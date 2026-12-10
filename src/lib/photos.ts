import { db, saveHousehold } from "./db";
import { uploadPhoto } from "./api";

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

async function doUpload() {
  let uploaded = 0;
  let failed = 0;
  const rows = await db.photos.where("uploaded").equals(0).filter((r) => !r.failed).toArray();
  for (const row of rows) {
    const household = await db.households.get(row.householdUuid);
    if (!household?.displayCode) continue;
    const localId = LOCAL_PREFIX + row.id;
    if (!household.photos.some((p) => p.assetId === localId)) continue;

    const res = await uploadPhoto(row.householdUuid, row.blob);
    if (!res.ok) {
      failed++;
      if (res.status === 409 && res.error === "PHOTO_LIMIT") await db.photos.update(row.id, { failed: true });
      continue;
    }
    // Re-read inside the transaction so an edit made during the upload is kept.
    await db.transaction("rw", db.households, db.photos, async () => {
      const cur = await db.households.get(row.householdUuid);
      if (cur) {
        cur.photos = cur.photos.map((p) => (p.assetId === localId ? { ...p, assetId: res.assetId } : p));
        await saveHousehold(cur);
      }
      await db.photos.delete(row.id);
    });
    uploaded++;
  }
  return { uploaded, failed };
}
