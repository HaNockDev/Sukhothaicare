import { describe, expect, it } from "vitest";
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
