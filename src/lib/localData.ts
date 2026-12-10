import { db } from "./db";
import { useDraftStore } from "./store";

/**
 * Distinct households the server has not fully received: never synced
 * (syncMeta.syncedAt === null) or with at least one photo not yet uploaded.
 */
export async function countPendingHouseholds(): Promise<number> {
  const pending = new Set(await db.households.filter((h) => h.syncMeta.syncedAt === null).primaryKeys());
  const unsentPhotos = await db.photos.where("uploaded").equals(0).toArray();
  for (const p of unsentPhotos) pending.add(p.householdUuid);
  return pending.size;
}

/** Wipes everything this device stored: used on logout so the next user starts clean. */
export async function clearLocalData(): Promise<void> {
  await db.transaction("rw", [db.households, db.auditLog, db.photos, db.drafts], async () => {
    await Promise.all([db.households.clear(), db.auditLog.clear(), db.photos.clear(), db.drafts.clear()]);
  });
  useDraftStore.getState().resetDraft();
}
