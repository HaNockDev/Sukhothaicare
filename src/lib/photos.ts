import { db, saveHousehold } from "./db";
import { uploadPhoto } from "./api";
import { DRAFT_KEY } from "./draftPersistence";

export const MAX_PHOTOS = 6;

const LOCAL_PREFIX = "local:";

export async function addLocalPhoto(householdUuid: string, blob: Blob): Promise<string> {
  const id = crypto.randomUUID();
  await db.photos.add({ id, householdUuid, blob, uploaded: 0 });
  return LOCAL_PREFIX + id;
}

export async function getLocalPhoto(assetId: string): Promise<Blob | undefined> {
  if (!assetId.startsWith(LOCAL_PREFIX)) return undefined;
  return (await db.photos.get(assetId.slice(LOCAL_PREFIX.length)))?.blob;
}

let running: Promise<{ uploaded: number; failed: number }> | null = null;

// Uploads local photos of households that have synced once (they need a
// displayCode, i.e. the server knows them). Failures stay queued.
export function uploadPendingPhotos(): Promise<{ uploaded: number; failed: number }> {
  if (!running) running = doUpload().finally(() => (running = null));
  return running;
}

// Replaces `local:<id>` with the server id in the stored household, if still present.
async function swapLocalRef(householdUuid: string, localId: string, serverId: string) {
  const cur = await db.households.get(householdUuid);
  if (!cur || !cur.photos.some((p) => p.assetId === localId)) return;
  cur.photos = cur.photos.map((p) => (p.assetId === localId ? { ...p, assetId: serverId } : p));
  await saveHousehold(cur);
}

async function doUpload() {
  let uploaded = 0;
  let failed = 0;

  // Uploaded rows are kept (a draft may still reference local:<id>); fix up any leftovers.
  const done = await db.photos.where("uploaded").equals(1).toArray();
  for (const row of done) {
    if (!row.serverAssetId) continue;
    await db.transaction("rw", db.households, async () => {
      await swapLocalRef(row.householdUuid, LOCAL_PREFIX + row.id, row.serverAssetId!);
    });
  }

  const rows = await db.photos.where("uploaded").equals(0).filter((r) => !r.failed).toArray();
  for (const row of rows) {
    const household = await db.households.get(row.householdUuid);
    if (!household?.displayCode) continue;
    const localId = LOCAL_PREFIX + row.id;
    if (!household.photos.some((p) => p.assetId === localId)) continue;

    const res = await uploadPhoto(row.householdUuid, row.blob, row.id);
    if (!res.ok) {
      failed++;
      if (res.status === 409 && res.error === "PHOTO_LIMIT") await db.photos.update(row.id, { failed: true });
      continue;
    }
    // Re-read inside the transaction so an edit made during the upload is kept.
    await db.transaction("rw", db.households, db.photos, async () => {
      await swapLocalRef(row.householdUuid, localId, res.assetId);
      await db.photos.update(row.id, { uploaded: 1, serverAssetId: res.assetId });
    });
    uploaded++;
  }
  await deleteSettledPhotoRows();
  return { uploaded, failed };
}

// An uploaded row is only dead weight once nothing can still point at it:
// no household or persisted draft references `local:<id>`, and its household
// has synced with the server id in place (an unsynced household may still be
// edited or re-sent with a local ref).
async function deleteSettledPhotoRows() {
  await db.transaction("rw", db.photos, db.households, db.drafts, async () => {
    const rows = await db.photos.where("uploaded").equals(1).toArray();
    if (rows.length === 0) return;
    const households = await db.households.toArray();
    const byUuid = new Map(households.map((h) => [h.householdUuid, h]));
    const draft = (await db.drafts.get(DRAFT_KEY))?.value.draft;
    for (const row of rows) {
      const localId = LOCAL_PREFIX + row.id;
      if (!row.serverAssetId) continue;
      if (households.some((h) => h.photos.some((p) => p.assetId === localId))) continue;
      if (draft?.photos.some((p) => p.assetId === localId)) continue;
      const owner = byUuid.get(row.householdUuid);
      if (!owner || owner.syncMeta.syncedAt === null) continue;
      if (!owner.photos.some((p) => p.assetId === row.serverAssetId)) continue;
      await db.photos.delete(row.id);
    }
  });
}
