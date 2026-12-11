import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./auth", () => ({ logout: vi.fn() }));
vi.mock("./sync", () => ({ syncAll: vi.fn() }));
vi.mock("./localData", () => ({ countPendingHouseholds: vi.fn(), clearLocalData: vi.fn() }));
vi.mock("./store", () => ({ hasUnsavedDraft: vi.fn(() => false) }));

import { logout } from "./auth";
import { syncAll } from "./sync";
import { clearLocalData, countPendingHouseholds } from "./localData";
import { hasUnsavedDraft } from "./store";
import { confirmAndLogout } from "./logoutFlow";

const count = vi.mocked(countPendingHouseholds);
const confirmMock = vi.fn();

const FIRST = "มี 3 ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?";
const SECOND = "ยังส่งไม่สำเร็จ ถ้าออกจากระบบตอนนี้ ข้อมูลที่ยังไม่ส่งจะถูกลบจากเครื่องนี้ ยืนยันไหม?";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("confirm", confirmMock);
  vi.stubGlobal("window", { confirm: confirmMock });
});

describe("confirmAndLogout", () => {
  it("(a) logs out without prompting when nothing is pending", async () => {
    count.mockResolvedValue(0);
    expect(await confirmAndLogout()).toBe(true);
    expect(confirmMock).not.toHaveBeenCalled();
    expect(logout).toHaveBeenCalledTimes(1);
    expect(clearLocalData).toHaveBeenCalledTimes(1);
  });

  it("(b) cancelling both confirms aborts and runs nothing", async () => {
    count.mockResolvedValue(3);
    confirmMock.mockReturnValue(false);
    expect(await confirmAndLogout()).toBe(false);
    expect(syncAll).not.toHaveBeenCalled();
    expect(logout).not.toHaveBeenCalled();
    expect(clearLocalData).not.toHaveBeenCalled();
  });

  it("(c) skips the second confirm when the sync clears everything", async () => {
    count.mockResolvedValueOnce(3).mockResolvedValueOnce(0);
    confirmMock.mockReturnValueOnce(true);
    expect(await confirmAndLogout()).toBe(true);
    expect(confirmMock).toHaveBeenCalledTimes(1);
    expect(confirmMock).toHaveBeenCalledWith(FIRST);
    expect(syncAll).toHaveBeenCalledTimes(1);
    expect(logout).toHaveBeenCalledTimes(1);
    expect(clearLocalData).toHaveBeenCalledTimes(1);
  });

  it("(d) aborts when the sync fails and the user cancels the second confirm", async () => {
    count.mockResolvedValue(3);
    confirmMock.mockReturnValueOnce(true).mockReturnValueOnce(false);
    expect(await confirmAndLogout()).toBe(false);
    expect(confirmMock).toHaveBeenNthCalledWith(1, FIRST);
    expect(confirmMock).toHaveBeenNthCalledWith(2, SECOND);
    expect(logout).not.toHaveBeenCalled();
    expect(clearLocalData).not.toHaveBeenCalled();
  });

  it("(e) logs out when the sync fails and the user accepts the second confirm", async () => {
    count.mockResolvedValue(3);
    confirmMock.mockReturnValue(true);
    expect(await confirmAndLogout()).toBe(true);
    expect(confirmMock).toHaveBeenNthCalledWith(2, SECOND);
    expect(logout).toHaveBeenCalledTimes(1);
    expect(clearLocalData).toHaveBeenCalledTimes(1);
  });

  it("(f) declining to send still warns before deleting, without syncing", async () => {
    count.mockResolvedValue(3);
    confirmMock.mockReturnValueOnce(false).mockReturnValueOnce(true);
    expect(await confirmAndLogout()).toBe(true);
    expect(confirmMock).toHaveBeenNthCalledWith(1, FIRST);
    expect(confirmMock).toHaveBeenNthCalledWith(2, SECOND);
    expect(syncAll).not.toHaveBeenCalled();
    expect(logout).toHaveBeenCalledTimes(1);
    expect(clearLocalData).toHaveBeenCalledTimes(1);
  });

  it("(g) counts a changed draft as pending even with no households", async () => {
    count.mockResolvedValue(0);
    vi.mocked(hasUnsavedDraft).mockReturnValue(true);
    confirmMock.mockReturnValue(false);
    expect(await confirmAndLogout()).toBe(false);
    expect(confirmMock).toHaveBeenNthCalledWith(1, "มี 1 ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?");
    expect(logout).not.toHaveBeenCalled();
    vi.mocked(hasUnsavedDraft).mockReturnValue(false);
  });
});
