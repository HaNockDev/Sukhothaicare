import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./store", () => ({
  hasUnsavedDraft: vi.fn(),
  isDraftPersistenceOn: vi.fn(),
  flushDraftSave: vi.fn(),
}));

import { flushDraftSave, hasUnsavedDraft, isDraftPersistenceOn } from "./store";
import { confirmAndUpdate } from "./updateFlow";

const CANNOT_SAVE = "ยังบันทึกแบบสำรวจไม่ได้ กรุณาส่งแบบสำรวจให้เสร็จก่อนอัปเดต";
const CONFIRM = "มีแบบสำรวจที่ยังทำไม่เสร็จ ระบบบันทึกไว้แล้ว อัปเดตตอนนี้เลยไหม?";
const confirmMock = vi.fn();
const alertMock = vi.fn();
const updateSW = vi.fn(async () => undefined);

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("window", { confirm: confirmMock, alert: alertMock });
  vi.mocked(flushDraftSave).mockResolvedValue(undefined);
  vi.mocked(isDraftPersistenceOn).mockReturnValue(true);
  vi.mocked(hasUnsavedDraft).mockReturnValue(false);
});

describe("confirmAndUpdate", () => {
  it("does not update while an unsaved draft cannot be persisted", async () => {
    vi.mocked(hasUnsavedDraft).mockReturnValue(true);
    vi.mocked(isDraftPersistenceOn).mockReturnValue(false);

    expect(await confirmAndUpdate(updateSW)).toBe(false);
    expect(alertMock).toHaveBeenCalledWith(CANNOT_SAVE);
    expect(confirmMock).not.toHaveBeenCalled();
    expect(updateSW).not.toHaveBeenCalled();
  });

  it("does nothing when the user cancels the confirm", async () => {
    vi.mocked(hasUnsavedDraft).mockReturnValue(true);
    confirmMock.mockReturnValue(false);

    expect(await confirmAndUpdate(updateSW)).toBe(false);
    expect(confirmMock).toHaveBeenCalledWith(CONFIRM);
    expect(updateSW).not.toHaveBeenCalled();
  });

  it("waits for the draft write before reloading into the new version", async () => {
    vi.mocked(hasUnsavedDraft).mockReturnValue(true);
    confirmMock.mockReturnValue(true);
    let finishWrite!: () => void;

    vi.mocked(flushDraftSave).mockReturnValue(new Promise<void>((r) => (finishWrite = r)));

    const done = confirmAndUpdate(updateSW);

    await Promise.resolve();
    expect(flushDraftSave).toHaveBeenCalled();
    expect(updateSW).not.toHaveBeenCalled();
    finishWrite();
    expect(await done).toBe(true);
    expect(updateSW).toHaveBeenCalledWith(true);
  });

  it("updates without asking when there is no draft in progress", async () => {
    vi.mocked(isDraftPersistenceOn).mockReturnValue(false);
    expect(await confirmAndUpdate(updateSW)).toBe(true);
    expect(confirmMock).not.toHaveBeenCalled();
    expect(alertMock).not.toHaveBeenCalled();
    expect(updateSW).toHaveBeenCalledWith(true);
  });
});
