import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
  uploadPhoto: vi.fn(),
  apiConfigured: true,
  syncHouseholds: vi.fn(),
  fetchHouseholds: vi.fn(),
}));

import { uploadPhoto } from "./api";
import { db } from "./db";
import { addLocalPhoto, getLocalPhoto, uploadPendingPhotos } from "./photos";
import { saveDraft } from "./draftPersistence";
import { emptyHousehold } from "./types";

const mockUpload = vi.mocked(uploadPhoto);

beforeEach(async () => {
  mockUpload.mockReset();
  await db.households.clear();
  await db.photos.clear();
  await db.drafts.clear();
});

async function syncedHouseholdWithPhoto() {
  const h = emptyHousehold();
  h.displayCode = "SK-0001";
  h.syncMeta.syncedAt = "2026-01-01T00:00:00Z";
  const assetId = await addLocalPhoto(h.householdUuid, new Blob(["abc"], { type: "image/jpeg" }));
  h.photos = [{ assetId, caption: "", takenAt: "2026-01-01T00:00:00Z" }];
  await db.households.put(h);
  return { h, assetId };
}

describe("local photos", () => {
  it("stores a blob locally and reads it back", async () => {
    const id = await addLocalPhoto("hh1", new Blob(["hello"], { type: "image/jpeg" }));
    expect(id.startsWith("local:")).toBe(true);
    const blob = await getLocalPhoto(id);
    expect(blob!.size).toBe(5);
  });

  it("uploads pending photos and swaps in the server id", async () => {
    const { h } = await syncedHouseholdWithPhoto();
    mockUpload.mockResolvedValue({ ok: true, assetId: "srv1" });

    expect(await uploadPendingPhotos()).toEqual({ uploaded: 1, failed: 0 });

    const stored = await db.households.get(h.householdUuid);
    expect(stored!.photos[0].assetId).toBe("srv1");
    expect(stored!.syncMeta.syncedAt).toBeNull();
    expect(mockUpload).toHaveBeenCalledWith(h.householdUuid, expect.any(Blob), h.photos[0].assetId.slice(6));
    const row = (await db.photos.toArray())[0];
    expect(row.uploaded).toBe(1);
    expect(row.serverAssetId).toBe("srv1");
    expect(await getLocalPhoto(h.photos[0].assetId)).toBeDefined();
  });

  it("swaps a stale local id saved from an open draft without uploading again", async () => {
    const { h, assetId } = await syncedHouseholdWithPhoto();
    mockUpload.mockResolvedValue({ ok: true, assetId: "srv1" });
    await uploadPendingPhotos();

    const stale = (await db.households.get(h.householdUuid))!;
    stale.photos = [{ assetId, caption: "", takenAt: "" }];
    await db.households.put(stale);

    await uploadPendingPhotos();
    expect((await db.households.get(h.householdUuid))!.photos[0].assetId).toBe("srv1");
    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  it("keeps the row after a failure and retries on the next call", async () => {
    await syncedHouseholdWithPhoto();
    mockUpload.mockResolvedValueOnce({ ok: false, status: 503, error: "down" });
    mockUpload.mockResolvedValueOnce({ ok: true, assetId: "srv2" });

    expect(await uploadPendingPhotos()).toEqual({ uploaded: 0, failed: 1 });
    expect(await db.photos.count()).toBe(1);
    expect(await uploadPendingPhotos()).toEqual({ uploaded: 1, failed: 0 });
    expect(mockUpload).toHaveBeenCalledTimes(2);
  });

  it("does not retry a photo rejected with PHOTO_LIMIT", async () => {
    await syncedHouseholdWithPhoto();
    mockUpload.mockResolvedValue({ ok: false, status: 409, error: "PHOTO_LIMIT" });

    await uploadPendingPhotos();
    await uploadPendingPhotos();
    expect(mockUpload).toHaveBeenCalledTimes(1);
  });

  it("skips households that have not synced yet", async () => {
    const h = emptyHousehold();
    const assetId = await addLocalPhoto(h.householdUuid, new Blob(["x"]));
    h.photos = [{ assetId, caption: "", takenAt: "" }];
    await db.households.put(h);

    expect(await uploadPendingPhotos()).toEqual({ uploaded: 0, failed: 0 });
    expect(mockUpload).not.toHaveBeenCalled();
  });
});

describe("uploaded photo row cleanup", () => {
  // Uploads the photo, then marks the household synced again (as a real sync would).
  async function uploadedAndResynced() {
    const { h, assetId } = await syncedHouseholdWithPhoto();
    mockUpload.mockResolvedValue({ ok: true, assetId: "srv1" });
    await uploadPendingPhotos();
    return { h, assetId, rowId: assetId.slice(6) };
  }
  async function markSynced(uuid: string) {
    const cur = (await db.households.get(uuid))!;
    cur.syncMeta.syncedAt = "2026-02-01T00:00:00Z";
    await db.households.put(cur);
  }

  it("deletes a row once the synced household holds the server id", async () => {
    const { h, rowId } = await uploadedAndResynced();
    await markSynced(h.householdUuid);
    await uploadPendingPhotos();
    expect(await db.photos.get(rowId)).toBeUndefined();
  });

  it("keeps the row while its household is still pending sync", async () => {
    const { rowId } = await uploadedAndResynced();
    await uploadPendingPhotos();
    expect(await db.photos.get(rowId)).toBeDefined();
  });

  it("keeps the row while the persisted draft references it", async () => {
    const { h, assetId, rowId } = await uploadedAndResynced();
    await markSynced(h.householdUuid);
    const draft = emptyHousehold();
    draft.photos = [{ assetId, caption: "", takenAt: "" }];
    await saveDraft({ draft, activeMemberIndex: 0 });
    await uploadPendingPhotos();
    expect(await db.photos.get(rowId)).toBeDefined();
  });

  it("keeps the row while a household still references the local id", async () => {
    const { h, assetId, rowId } = await uploadedAndResynced();
    await markSynced(h.householdUuid);
    const other = emptyHousehold();
    other.photos = [{ assetId, caption: "", takenAt: "" }];
    await db.households.put(other);
    await uploadPendingPhotos();
    expect(await db.photos.get(rowId)).toBeDefined();
  });
});
