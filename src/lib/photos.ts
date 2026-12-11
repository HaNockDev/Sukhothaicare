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

// Replaces `local:<id>` with the server id in the stored household, if still
// present. Returns true when it changed the household (which re-queues it
// for a push, so the server gets the server id).
async function swapLocalRef(householdUuid: string, localId: string, serverId: string): Promise<boolean> {
  const cur = await db.households.get(householdUuid);

  if (!cur || !cur.photos.some((p) => p.assetId === localId)) return false;
  cur.photos = cur.photos.map((p) => (p.assetId === localId ? { ...p, assetId: serverId } : p));
  await saveHousehold(cur);

  return true;
}

// Uploaded rows are kept while a draft may still reference local:<id>. A
// household saved from such a draft holds a stale ref; swap it before the
// push so a stale local id never overwrites a good server id.
export async function swapUploadedRefs(): Promise<number> {
  let swapped = 0;
  const done = await db.photos.where("uploaded").equals(1).toArray();

  for (const row of done) {
    if (!row.serverAssetId) continue;
    const changed = await db.transaction("rw", db.households, () =>
      swapLocalRef(row.householdUuid, LOCAL_PREFIX + row.id, row.serverAssetId!)
    );

    if (changed) swapped++;
  }

  return swapped;
}

// The server will never accept these, so retrying only burns data: 404 (not
// this user's household), 409 PHOTO_LIMIT, 413 too large, 415 wrong type.
function isPermanentFailure(res: { status: number; error: string }) {
  return res.status === 404 || res.status === 413 || res.status === 415 || (res.status === 409 && res.error === "PHOTO_LIMIT");
}

// Uploads local photos of households that have synced once (they need a
// displayCode, i.e. the server knows them). Temporary failures stay queued;
// permanent ones are marked `failed` and skipped from then on. `swapped`
// counts households that now hold a server id and need another push.
export async function uploadNewPhotos(): Promise<{ uploaded: number; failed: number; swapped: number }> {
  let uploaded = 0;
  let failed = 0;
  let swapped = 0;

  const rows = await db.photos.where("uploaded").equals(0).filter((r) => !r.failed).toArray();

  for (const row of rows) {
    const household = await db.households.get(row.householdUuid);

    if (!household?.displayCode) continue;
    const localId = LOCAL_PREFIX + row.id;

    if (!household.photos.some((p) => p.assetId === localId)) continue;

    const res = await uploadPhoto(row.householdUuid, row.blob, row.id);

    if (!res.ok) {
      failed++;
      if (isPermanentFailure(res)) await db.photos.update(row.id, { failed: true });
      continue;
    }
    // Re-read inside the transaction so an edit made during the upload is kept.
    const changed = await db.transaction("rw", db.households, db.photos, async () => {
      const didSwap = await swapLocalRef(row.householdUuid, localId, res.assetId);

      await db.photos.update(row.id, { uploaded: 1, serverAssetId: res.assetId });

      return didSwap;
    });

    uploaded++;
    if (changed) swapped++;
  }

  return { uploaded, failed, swapped };
}

// An uploaded row is only dead weight once nothing can still point at it:
// no household or persisted draft references `local:<id>`, and its household
// has synced with the server id in place (an unsynced household may still be
// edited or re-sent with a local ref).
export async function deleteSettledPhotoRows() {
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
