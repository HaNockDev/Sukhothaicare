import Dexie, { type Table } from "dexie";
import type { Household, AuditLogEntry } from "./types";
import { apiConfigured, syncHouseholds } from "./api";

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
    // v2: Main.tsx sorts the household list by syncMeta.lastModifiedAt, which
    // requires that keyPath to be indexed — it wasn't in v1, which crashed the
    // app on load with "KeyPath syncMeta.lastModifiedAt ... is not indexed".
    this.version(2).stores({
      households: "householdUuid, review.status, syncMeta.syncedAt, syncMeta.lastModifiedAt",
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

// Pushes unsynced households to the test backend (see docs/API.md §3 and
// sukhothaicare-backend/README.md). No-ops cleanly when VITE_API_BASE_URL
// isn't configured, or when offline — the app stays fully usable either way,
// this is strictly additive.
export async function trySyncPendingHouseholds(): Promise<{ attempted: number; synced: number; error?: string }> {
  if (!navigator.onLine || !apiConfigured) return { attempted: 0, synced: 0 };
  const pending = await db.households.filter((h) => h.syncMeta.syncedAt === null).toArray();
  if (pending.length === 0) return { attempted: 0, synced: 0 };

  const result = await syncHouseholds(pending);
  if (!result.ok) return { attempted: pending.length, synced: 0, error: result.error };

  let synced = 0;
  for (const r of result.data.results) {
    if (r.status === "created" || r.status === "updated") {
      const h = pending.find((p) => p.householdUuid === r.householdUuid);
      if (h) {
        await db.households.put({
          ...h,
          displayCode: r.displayCode ?? h.displayCode,
          syncMeta: { ...h.syncMeta, syncedAt: new Date().toISOString() },
        });
        synced++;
      }
    }
  }
  return { attempted: pending.length, synced };
}
