import Dexie, { type Table } from "dexie";
import type { Household, AuditLogEntry } from "./types";

// Local-first storage. This is the "offline" half of the offline-first design:
// every write lands here first and is queued for sync; nothing waits on a network call.
class SukhothaiCareDB extends Dexie {
  households!: Table<Household, string>;
  auditLog!: Table<AuditLogEntry, number>;

  constructor() {
    super("sukhothaicare");
    this.version(1).stores({
      households: "householdUuid, review.status, syncMeta.syncedAt",
      auditLog: "++id, householdUuid, changedAt",
    });
  }
}

export const db = new SukhothaiCareDB();

export async function logChange(entry: Omit<AuditLogEntry, "id" | "changedAt">) {
  await db.auditLog.add({ ...entry, changedAt: new Date().toISOString() });
}

export async function saveHousehold(h: Household) {
  h.syncMeta.lastModifiedAt = new Date().toISOString();
  await db.households.put(h);
}

// Stub for the real sync call: POST unsynced, approved-or-not households to the
// backend's /api/households/sync endpoint (see README). Swap this out once the
// API exists; the rest of the app only depends on saveHousehold/db.households.
export async function trySyncPendingHouseholds(): Promise<{ attempted: number; synced: number }> {
  if (!navigator.onLine) return { attempted: 0, synced: 0 };
  const pending = await db.households.filter((h) => h.syncMeta.syncedAt === null).toArray();
  // TODO: replace with real fetch() to the backend once the API is live.
  return { attempted: pending.length, synced: 0 };
}
