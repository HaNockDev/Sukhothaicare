import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
  apiConfigured: true,
  syncHouseholds: vi.fn(),
  fetchHouseholds: vi.fn(),
}));

import { db } from "./db";
import { clearLocalData, countPendingHouseholds } from "./localData";
import { useDraftStore } from "./store";
import { emptyHousehold } from "./types";

beforeEach(async () => {
  await Promise.all([db.households.clear(), db.auditLog.clear(), db.photos.clear(), db.drafts.clear()]);
});

describe("countPendingHouseholds", () => {
  it("counts only households that were never synced", async () => {
    const pending = emptyHousehold();
    pending.syncMeta.syncedAt = null;
    const synced = emptyHousehold();
    synced.syncMeta.syncedAt = "2026-01-01T00:00:00Z";
    await db.households.bulkPut([pending, synced]);
    expect(await countPendingHouseholds()).toBe(1);
  });

  it("also counts synced households that still have unsent photos, once each", async () => {
    const a = emptyHousehold();
    a.syncMeta.syncedAt = "2026-01-01T00:00:00Z";
    const b = emptyHousehold();
    b.syncMeta.syncedAt = "2026-01-01T00:00:00Z";
    const c = emptyHousehold();
    c.syncMeta.syncedAt = null;
    await db.households.bulkPut([a, b, c]);
    await db.photos.bulkPut([
      { id: "1", householdUuid: a.householdUuid, blob: new Blob(["x"]), uploaded: 0 },
      { id: "2", householdUuid: a.householdUuid, blob: new Blob(["x"]), uploaded: 0 },
      { id: "3", householdUuid: b.householdUuid, blob: new Blob(["x"]), uploaded: 1 },
      { id: "4", householdUuid: c.householdUuid, blob: new Blob(["x"]), uploaded: 0 },
    ]);
    expect(await countPendingHouseholds()).toBe(2); // a (unsent photos) and c (unsynced)
  });
});

describe("clearLocalData", () => {
  it("empties households, auditLog, photos and drafts and resets the in-memory draft", async () => {
    const h = emptyHousehold();
    await db.households.put(h);
    await db.auditLog.add({ householdUuid: h.householdUuid, changedAt: "2026-01-01" } as never);
    await db.photos.put({ id: "p1", householdUuid: h.householdUuid, blob: new Blob(["x"]), uploaded: 0 });
    await db.drafts.put({ key: "current", value: { draft: h, activeMemberIndex: 0 } });
    useDraftStore.setState({ draft: { ...emptyHousehold(), houseStructure: "two_story" } });

    await clearLocalData();

    expect(await db.households.count()).toBe(0);
    expect(await db.auditLog.count()).toBe(0);
    expect(await db.photos.count()).toBe(0);
    expect(await db.drafts.count()).toBe(0);
    expect(useDraftStore.getState().draft.houseStructure).not.toBe("two_story");
  });
});
