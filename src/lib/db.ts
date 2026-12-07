import Dexie, { type Table } from "dexie";
import type { Household, AuditLogEntry } from "./types";
import { apiConfigured, syncHouseholds, fetchHouseholds } from "./api";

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

// Root-cause fix for "ข้อมูล รอ sync อยู่เหมือนเดิม" (a household stays
// stuck showing the "รอ sync" badge forever): trySyncPendingHouseholds()
// above only ever *pushes* local changes up. Once a household has been
// pushed once, syncMeta.syncedAt is set and it's never pending again, so
// that function has nothing left to do for it — but nothing ever pulls
// the *server's* side of the story back down. A household's local
// review.status is set once, locally, at submit time ("submitted", which
// StatusPill labels "รอ sync") and is otherwise only changed by this same
// device later approving/rejecting it as a reviewer. For an ordinary
// surveyor's own device, that never happens — so a household a reviewer
// approved or rejected from a completely different device/account stays
// frozen on "รอ sync" forever on the surveyor's own phone, even though the
// real review already happened and the server knows about it. This pulls
// each already-synced local household's current review state down from
// the server and merges it in, without touching anything still pending
// a push (so we never clobber local edits that haven't gone out yet).
export async function pullHouseholdReviewUpdates(): Promise<{ checked: number; updated: number; error?: string }> {
  if (!navigator.onLine || !apiConfigured) return { checked: 0, updated: 0 };
  const local = await db.households.toArray();
  const synced = local.filter((h) => h.syncMeta.syncedAt !== null);
  if (synced.length === 0) return { checked: 0, updated: 0 };

  const result = await fetchHouseholds();
  if (!result.ok) return { checked: synced.length, updated: 0, error: result.error };

  let updated = 0;
  for (const server of result.data) {
    const existing = synced.find((h) => h.householdUuid === server.householdUuid);
    if (!existing) continue;
    const changed =
      existing.review.status !== server.review.status ||
      existing.displayCode !== server.displayCode ||
      JSON.stringify(existing.review.sectionStatus) !== JSON.stringify(server.review.sectionStatus);
    if (!changed) continue;
    await db.households.put({
      ...existing,
      displayCode: server.displayCode ?? existing.displayCode,
      review: { ...existing.review, ...server.review },
    });
    updated++;
  }
  return { checked: synced.length, updated };
}
