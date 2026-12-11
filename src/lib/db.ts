import type { Household, AuditLogEntry } from "./types";

import Dexie, { type Table } from "dexie";

import { apiConfigured, syncHouseholds, fetchHouseholds } from "./api";

// A photo taken offline, kept as a Blob until it can be uploaded. `uploaded`
// is 0/1 (booleans are not valid IndexedDB keys); `failed` marks a permanent
// rejection (404, 409 PHOTO_LIMIT, 413, 415) that must not be retried.
export interface DraftRow {
  key: string;
  value: { draft: Household; activeMemberIndex: number; mode?: "new" | "edit"; base?: string | null };
}

export interface PhotoRow {
  id: string;
  householdUuid: string;
  blob: Blob;
  uploaded: 0 | 1;
  serverAssetId?: string;
  failed?: boolean;
}

// Local-first storage. This is the "offline" half of the offline-first design:
// every write lands here first and is queued for sync; nothing waits on a network call.
class SukhothaiCareDB extends Dexie {
  households!: Table<Household, string>;
  auditLog!: Table<AuditLogEntry, number>;
  photos!: Table<PhotoRow, string>;
  drafts!: Table<DraftRow, string>;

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
    // v3: photos taken in the wizard are stored as Blobs so they survive reloads;
    // drafts keeps the in-progress survey (key "current") across reloads.
    this.version(3).stores({
      households: "householdUuid, review.status, syncMeta.syncedAt, syncMeta.lastModifiedAt",
      auditLog: "++id, householdUuid, changedAt",
      photos: "id, householdUuid, uploaded",
      drafts: "key",
    });
  }
}

export const db = new SukhothaiCareDB();

export async function logChange(entry: Omit<AuditLogEntry, "id" | "changedAt">) {
  await db.auditLog.add({ ...entry, changedAt: new Date().toISOString() });
}

// A user edit: stamps the modification time and queues the record for sync.
export async function saveHousehold(h: Household) {
  h.syncMeta.lastModifiedAt = new Date().toISOString();
  h.syncMeta.syncedAt = null;
  await db.households.put(h);
}

// Writes server-derived data (pull, post-sync bookkeeping) without touching
// syncMeta, so it is not mistaken for a pending edit.
export async function saveFromServer(h: Household) {
  await db.households.put(h);
}

// A reviewer's decision, written locally without queueing a push: /sync is
// surveyor-only (a reviewer gets 403), and the decision already reaches the
// server through the PATCH endpoints. syncedAt stays set so the record is
// never counted as pending and the reviewer pulls can still refresh it.
export async function saveReviewDecision(h: Household) {
  const syncedAt = h.syncMeta.syncedAt ?? new Date().toISOString();

  await db.households.put({ ...h, syncMeta: { ...h.syncMeta, syncedAt } });
}

// Households per POST /households/sync request. The backend rejects more
// than 50; 25 keeps each request small on a slow connection.
const PUSH_CHUNK_SIZE = 25;

// Pushes unsynced households to the backend (see docs/API.md §3 and
// sukhothaicare-backend/README.md) in chunks of PUSH_CHUNK_SIZE. No-ops
// cleanly when VITE_API_BASE_URL isn't configured, or when offline. Call it
// through syncAll() in lib/sync.ts, which orders it with the photo uploads.
export async function pushPendingHouseholds(): Promise<{ attempted: number; synced: number; error?: string }> {
  if (!navigator.onLine || !apiConfigured) return { attempted: 0, synced: 0 };
  const pending = await db.households.filter((h) => h.syncMeta.syncedAt === null).toArray();

  if (pending.length === 0) return { attempted: 0, synced: 0 };

  let synced = 0;
  let error: string | undefined;

  for (let i = 0; i < pending.length; i += PUSH_CHUNK_SIZE) {
    const chunk = await pushChunk(pending.slice(i, i + PUSH_CHUNK_SIZE));

    synced += chunk.synced;
    error ??= chunk.error;
  }

  return { attempted: pending.length, synced, ...(error ? { error } : {}) };
}

async function pushChunk(households: Household[]): Promise<{ synced: number; error?: string }> {
  const sentModifiedAt = new Map(households.map((h) => [h.householdUuid, h.syncMeta.lastModifiedAt]));
  const result = await syncHouseholds(households);

  if (!result.ok) return { synced: 0, error: result.error };

  let synced = 0;

  for (const r of result.data.results) {
    if (r.status === "created" || r.status === "updated") {
      if (!sentModifiedAt.has(r.householdUuid)) continue;
      // Re-read inside a transaction: an edit saved while the request was in
      // flight must stay pending, so syncedAt is only set if the record is
      // still the version that was sent.
      await db.transaction("rw", db.households, async () => {
        const cur = await db.households.get(r.householdUuid);

        if (!cur) return;
        cur.displayCode = r.displayCode ?? cur.displayCode;
        if (cur.syncMeta.lastModifiedAt === sentModifiedAt.get(r.householdUuid)) {
          cur.syncMeta.syncedAt = new Date().toISOString();
        }
        await db.households.put(cur);
      });
      synced++;
    }
  }

  return { synced };
}

// Root-cause fix for "ข้อมูล รอ sync อยู่เหมือนเดิม" (a household stays
// stuck showing the "รอ sync" badge forever): the push above only ever
// sends local changes up. Once a household has been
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
    const wrote = await db.transaction("rw", db.households, async () => {
      const cur = await db.households.get(existing.householdUuid);

      if (!cur || cur.syncMeta.syncedAt === null) return false;
      await db.households.put({
        ...cur,
        displayCode: server.displayCode ?? cur.displayCode,
        review: { ...cur.review, ...server.review },
      });

      return true;
    });

    if (!wrote) continue;
    updated++;
  }

  return { checked: synced.length, updated };
}

// A reviewer needs to see every household in the system to review it — not
// just ones that happen to already be in this device's local IndexedDB.
// Every other function in this file only ever touches records that are
// already here (the push sends what this device created;
// pullHouseholdReviewUpdates only refreshes an *existing* local record's
// review state). Nothing anywhere ever brought in a household this device
// never created itself — which is fine for a surveyor (their own local data
// is everything they need), but means a reviewer logging in on their own
// phone, one that's never been used to survey anything, would see zero
// households: ApproveList.tsx and Main.tsx's reviewer view both just query
// local Dexie. This is the other half of that: a full upsert of every
// household the server will hand back for this account (which, for a
// reviewer token, is every household — see the backend's GET /households
// scoping), not just a merge into records that already exist locally.
export async function pullAllHouseholdsForReviewer(): Promise<{ count: number; error?: string }> {
  if (!navigator.onLine || !apiConfigured) return { count: 0 };
  const result = await fetchHouseholds();

  if (!result.ok) return { count: 0, error: result.error };

  const local = await db.households.toArray();
  const localByUuid = new Map(local.map((h) => [h.householdUuid, h]));

  for (const server of result.data) {
    const existing = localByUuid.get(server.householdUuid);

    // A record with local edits not yet pushed (syncMeta.syncedAt === null)
    // is left alone — same rule as pullHouseholdReviewUpdates, so this
    // never clobbers unsynced work. Everything else is a straight upsert
    // from the server's copy, which is the source of truth once synced.
    if (existing && existing.syncMeta.syncedAt === null) continue;
    await db.transaction("rw", db.households, async () => {
      const cur = await db.households.get(server.householdUuid);

      if (cur && cur.syncMeta.syncedAt === null) return;
      await db.households.put(server);
    });
  }

  return { count: result.data.length };
}
