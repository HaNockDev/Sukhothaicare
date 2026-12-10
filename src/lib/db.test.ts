import { describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
  apiConfigured: true,
  syncHouseholds: vi.fn(),
  fetchHouseholds: vi.fn(),
}));

import { db, saveFromServer, saveHousehold } from "./db";
import { emptyHousehold } from "./types";

describe("saveHousehold / saveFromServer", () => {
  it("queues a user edit for sync again", async () => {
    const h = emptyHousehold();
    h.syncMeta.syncedAt = "2026-01-01T00:00:00Z";
    h.syncMeta.lastModifiedAt = "2026-01-01T00:00:00Z";
    await db.households.put(h);

    await saveHousehold({ ...h, houseStructure: "changed" } as typeof h);

    const stored = await db.households.get(h.householdUuid);
    expect(stored!.syncMeta.syncedAt).toBeNull();
    expect(stored!.syncMeta.lastModifiedAt > "2026-01-01T00:00:00Z").toBe(true);
  });

  it("keeps syncMeta as given when saving from the server", async () => {
    const h = emptyHousehold();
    h.syncMeta.syncedAt = "2026-02-02T00:00:00Z";
    await saveFromServer(h);

    const stored = await db.households.get(h.householdUuid);
    expect(stored!.syncMeta.syncedAt).toBe("2026-02-02T00:00:00Z");
  });
});

describe("sync bookkeeping", () => {
  it("keeps an edit saved while the sync was in flight pending", async () => {
    const { syncHouseholds } = await import("./api");
    const { trySyncPendingHouseholds } = await import("./db");
    vi.stubGlobal("navigator", { onLine: true });

    const h = emptyHousehold();
    h.syncMeta.syncedAt = null;
    h.syncMeta.lastModifiedAt = "2026-01-01T00:00:00Z";
    await db.households.put(h);

    vi.mocked(syncHouseholds).mockImplementation(async () => {
      const cur = (await db.households.get(h.householdUuid))!;
      await saveHousehold({ ...cur, houseStructure: "edited mid-sync" } as typeof cur);
      return { ok: true, data: { results: [{ householdUuid: h.householdUuid, status: "created", displayCode: "SK-9" }] } };
    });

    await trySyncPendingHouseholds();
    vi.unstubAllGlobals();

    const stored = await db.households.get(h.householdUuid);
    expect(stored!.syncMeta.syncedAt).toBeNull();
    expect((stored as unknown as { houseStructure: string }).houseStructure).toBe("edited mid-sync");
    expect(stored!.displayCode).toBe("SK-9");
  });
});
