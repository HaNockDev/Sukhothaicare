import { db } from "./db";
import { useDraftStore } from "./store";

/** Households not yet confirmed by the server (syncMeta.syncedAt === null). */
export async function countPendingHouseholds(): Promise<number> {
  return db.households.filter((h) => h.syncMeta.syncedAt === null).count();
}

/** Wipes everything this device stored: used on logout so the next user starts clean. */
export async function clearLocalData(): Promise<void> {
  await db.transaction("rw", [db.households, db.auditLog, db.photos, db.drafts], async () => {
    await Promise.all([db.households.clear(), db.auditLog.clear(), db.photos.clear(), db.drafts.clear()]);
  });
  useDraftStore.getState().resetDraft();
}
