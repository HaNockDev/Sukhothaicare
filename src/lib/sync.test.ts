import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
  apiConfigured: true,
  syncHouseholds: vi.fn(),
  fetchHouseholds: vi.fn(),
  uploadPhoto: vi.fn(),
}));

import { syncHouseholds, uploadPhoto } from "./api";
import { db, saveHousehold } from "./db";
import { addLocalPhoto } from "./photos";
import { syncAll } from "./sync";
import { emptyHousehold, type Household } from "./types";

const mockSync = vi.mocked(syncHouseholds);
const mockUpload = vi.mocked(uploadPhoto);
const PROFILE_KEY = "sukhothaicare:surveyorProfile";

// Answers every pushed household as created, and keeps a copy of each payload.
const payloads: Household[][] = [];

function acceptAll() {
  return async (hs: Household[]) => {
    payloads.push(structuredClone(hs));

    return {
      ok: true as const,
      data: { results: hs.map((h) => ({ householdUuid: h.householdUuid, status: "created", displayCode: "SK-1" })) },
    };
  };
}

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));

  return { promise, resolve };
}

async function pendingHousehold(lastModifiedAt = "2026-01-01T00:00:00Z") {
  const h = emptyHousehold();

  h.syncMeta.syncedAt = null;
  h.syncMeta.lastModifiedAt = lastModifiedAt;
  await db.households.put(h);

  return h;
}

async function pendingHouseholdWithPhoto() {
  const h = emptyHousehold();

  h.syncMeta.syncedAt = null;
  const assetId = await addLocalPhoto(h.householdUuid, new Blob(["abc"], { type: "image/jpeg" }));

  h.photos = [{ assetId, caption: "", takenAt: "2026-01-01T00:00:00Z" }];
  await db.households.put(h);

  return { h, assetId };
}

beforeEach(async () => {
  vi.clearAllMocks();
  mockSync.mockReset();
  mockUpload.mockReset();
  payloads.length = 0;
  await Promise.all([db.households.clear(), db.photos.clear(), db.drafts.clear()]);
  vi.stubGlobal("navigator", { onLine: true });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("syncAll", () => {
  it("1. pushes again after the upload so the server gets the photo's server id", async () => {
    const { h } = await pendingHouseholdWithPhoto();

    mockSync.mockImplementation(acceptAll());
    mockUpload.mockResolvedValue({ ok: true, assetId: "srv1" });

    const result = await syncAll();

    expect(mockSync).toHaveBeenCalledTimes(2);
    expect(payloads[0][0].photos[0].assetId.startsWith("local:")).toBe(true);
    expect(payloads[1][0].photos[0].assetId).toBe("srv1");
    const stored = (await db.households.get(h.householdUuid))!;

    expect(stored.syncMeta.syncedAt).not.toBeNull();
    expect(stored.photos[0].assetId).toBe("srv1");
    expect(result.uploaded).toBe(1);
  });

  it("2. runs one pipeline at a time: never more than one /sync in flight", async () => {
    await pendingHousehold();
    const gate = deferred();
    let inFlight = 0;
    let maxInFlight = 0;

    mockSync.mockImplementation(async (hs) => {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await gate.promise;
      inFlight--;

      return acceptAll()(hs);
    });

    const runs = [syncAll(), syncAll(), syncAll()];

    await vi.waitFor(() => expect(mockSync).toHaveBeenCalled());
    gate.resolve();
    await Promise.all(runs);

    expect(maxInFlight).toBe(1);
    expect(mockSync).toHaveBeenCalledTimes(1);
  });

  it("3. a caller that joins mid-run resolves only after its household is pushed", async () => {
    const h1 = await pendingHousehold();
    const gate = deferred();

    mockSync.mockImplementation(async (hs) => {
      if (hs.some((h) => h.householdUuid === h1.householdUuid)) await gate.promise;

      return acceptAll()(hs);
    });

    const first = syncAll();

    await vi.waitFor(() => expect(mockSync).toHaveBeenCalledTimes(1));
    const h2 = emptyHousehold();

    await saveHousehold(h2);
    const second = syncAll();

    gate.resolve();
    await second;

    expect((await db.households.get(h2.householdUuid))!.syncMeta.syncedAt).not.toBeNull();
    await first;
  });

  it("4. pushes once when there are no photos", async () => {
    await pendingHousehold();
    mockSync.mockImplementation(acceptAll());
    await syncAll();
    expect(mockSync).toHaveBeenCalledTimes(1);
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("5. keeps a photo that failed with 503 and uploads it on the next run", async () => {
    await pendingHouseholdWithPhoto();
    mockSync.mockImplementation(acceptAll());
    mockUpload.mockResolvedValueOnce({ ok: false, status: 503, error: "down" });
    mockUpload.mockResolvedValueOnce({ ok: true, assetId: "srv2" });

    const first = await syncAll();

    expect(mockSync).toHaveBeenCalledTimes(1);
    expect(first.failed).toBe(1);
    const row = (await db.photos.toArray())[0];

    expect(row.uploaded).toBe(0);
    expect(row.failed).toBeFalsy();

    await syncAll();
    expect(mockUpload).toHaveBeenCalledTimes(2);
    expect((await db.households.toArray())[0].photos[0].assetId).toBe("srv2");
  });

  it("6. swaps a stale local ref before pushing, without uploading again", async () => {
    const h = emptyHousehold();

    h.syncMeta.syncedAt = null;
    await db.photos.put({ id: "x", householdUuid: h.householdUuid, blob: new Blob(["x"]), uploaded: 1, serverAssetId: "srv1" });
    h.photos = [{ assetId: "local:x", caption: "", takenAt: "" }];
    await db.households.put(h);
    mockSync.mockImplementation(acceptAll());

    await syncAll();

    expect(payloads[0][0].photos[0].assetId).toBe("srv1");
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("7. a failing step does not block the others, and the next run starts fresh", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const h = emptyHousehold();

    h.displayCode = "SK-1";
    h.syncMeta.syncedAt = null;
    const assetId = await addLocalPhoto(h.householdUuid, new Blob(["abc"]));

    h.photos = [{ assetId, caption: "", takenAt: "" }];
    await db.households.put(h);
    mockSync.mockRejectedValueOnce(new Error("boom"));
    mockUpload.mockResolvedValue({ ok: true, assetId: "srv1" });

    await expect(syncAll()).resolves.toBeDefined();
    expect(mockUpload).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalled();

    mockSync.mockImplementation(acceptAll());
    const callsBefore = mockSync.mock.calls.length;

    await syncAll();
    expect(mockSync.mock.calls.length).toBeGreaterThan(callsBefore);
    expect((await db.households.get(h.householdUuid))!.syncMeta.syncedAt).not.toBeNull();
  });

  it("8. sends 60 pending households in chunks of at most 25", async () => {
    await db.households.bulkPut(
      Array.from({ length: 60 }, () => {
        const h = emptyHousehold();

        h.syncMeta.syncedAt = null;

        return h;
      })
    );
    mockSync.mockImplementation(acceptAll());

    await syncAll();

    expect(mockSync).toHaveBeenCalledTimes(3);
    expect(payloads.map((p) => p.length)).toEqual([25, 25, 10]);
    expect(await db.households.filter((h) => h.syncMeta.syncedAt === null).count()).toBe(0);
  });

  it("9. makes no API calls while offline", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    await pendingHouseholdWithPhoto();
    await syncAll();
    expect(mockSync).not.toHaveBeenCalled();
    expect(mockUpload).not.toHaveBeenCalled();
  });

  it("10. stops after MAX_PASSES even when every pass re-dirties a record", async () => {
    const h = await pendingHousehold();
    let n = 0;

    mockSync.mockImplementation(async (hs) => {
      n++;
      const cur = (await db.households.get(h.householdUuid))!;

      await db.households.put({
        ...cur,
        syncMeta: { ...cur.syncMeta, syncedAt: null, lastModifiedAt: `2026-01-0${n + 1}T00:00:00Z` },
      });
      void syncAll();

      return acceptAll()(hs);
    });

    await syncAll();

    expect(mockSync).toHaveBeenCalledTimes(3);
  });

  it("11. marks a photo rejected with 404 as failed and never retries it", async () => {
    await pendingHouseholdWithPhoto();
    mockSync.mockImplementation(acceptAll());
    mockUpload.mockResolvedValue({ ok: false, status: 404, error: "NOT_FOUND" });

    await syncAll();
    expect((await db.photos.toArray())[0].failed).toBe(true);
    await syncAll();
    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  it("12. skips the whole run on a reviewer account", async () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ accessRole: "reviewer" }));
    await pendingHouseholdWithPhoto();
    await syncAll();
    expect(mockSync).not.toHaveBeenCalled();
    expect(mockUpload).not.toHaveBeenCalled();
  });
});
