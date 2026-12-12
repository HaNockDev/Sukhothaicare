import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/auth", () => ({ logout: vi.fn() }));
vi.mock("@/services/sync", () => ({ syncAll: vi.fn() }));
vi.mock("@/services/localData", () => ({
	countPendingHouseholds: vi.fn(),
	clearLocalData: vi.fn(),
}));
vi.mock("@/stores/confirm", () => ({ askConfirm: vi.fn() }));
vi.mock("@/stores/draft", () => ({ hasUnsavedDraft: vi.fn(() => false) }));

import { logout } from "@/services/auth";
import { syncAll } from "@/services/sync";
import { clearLocalData, countPendingHouseholds } from "@/services/localData";
import { askConfirm } from "@/stores/confirm";
import { hasUnsavedDraft } from "@/stores/draft";
import { confirmAndLogout } from "@/services/logoutFlow";

const count = vi.mocked(countPendingHouseholds);
const confirmMock = vi.mocked(askConfirm);

const FIRST = expect.objectContaining({
	message: "มี 3 ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?",
});
const SECOND = expect.objectContaining({ confirmLabel: "ลบและออก", tone: "danger" });

beforeEach(() => {
	vi.clearAllMocks();
});

describe("confirmAndLogout", () => {
	it("(a) logs out without prompting when nothing is pending", async () => {
		count.mockResolvedValue(0);
		expect(await confirmAndLogout()).toBe(true);
		expect(confirmMock).not.toHaveBeenCalled();
		expect(logout).toHaveBeenCalledTimes(1);
		expect(clearLocalData).toHaveBeenCalledTimes(1);
	});

	it("asks the given question when nothing is pending, and cancel keeps the session", async () => {
		const question = { title: "t", message: "m", confirmLabel: "ok" };

		count.mockResolvedValue(0);
		confirmMock.mockResolvedValue(false);
		expect(await confirmAndLogout(question)).toBe(false);
		expect(confirmMock).toHaveBeenCalledWith(question);
		expect(logout).not.toHaveBeenCalled();
		expect(clearLocalData).not.toHaveBeenCalled();
	});

	it("(b) cancelling both confirms aborts and runs nothing", async () => {
		count.mockResolvedValue(3);
		confirmMock.mockResolvedValue(false);
		expect(await confirmAndLogout()).toBe(false);
		expect(syncAll).not.toHaveBeenCalled();
		expect(logout).not.toHaveBeenCalled();
		expect(clearLocalData).not.toHaveBeenCalled();
	});

	it("(c) skips the second confirm when the sync clears everything", async () => {
		count.mockResolvedValueOnce(3).mockResolvedValueOnce(0);
		confirmMock.mockResolvedValueOnce(true);
		expect(await confirmAndLogout()).toBe(true);
		expect(confirmMock).toHaveBeenCalledTimes(1);
		expect(confirmMock).toHaveBeenCalledWith(FIRST);
		expect(syncAll).toHaveBeenCalledTimes(1);
		expect(logout).toHaveBeenCalledTimes(1);
		expect(clearLocalData).toHaveBeenCalledTimes(1);
	});

	it("(d) aborts when the sync fails and the user cancels the second confirm", async () => {
		count.mockResolvedValue(3);
		confirmMock.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
		expect(await confirmAndLogout()).toBe(false);
		expect(confirmMock).toHaveBeenNthCalledWith(1, FIRST);
		expect(confirmMock).toHaveBeenNthCalledWith(2, SECOND);
		expect(logout).not.toHaveBeenCalled();
		expect(clearLocalData).not.toHaveBeenCalled();
	});

	it("(e) logs out when the sync fails and the user accepts the second confirm", async () => {
		count.mockResolvedValue(3);
		confirmMock.mockResolvedValue(true);
		expect(await confirmAndLogout()).toBe(true);
		expect(confirmMock).toHaveBeenNthCalledWith(2, SECOND);
		expect(logout).toHaveBeenCalledTimes(1);
		expect(clearLocalData).toHaveBeenCalledTimes(1);
	});

	it("(f) declining to send still warns before deleting, without syncing", async () => {
		count.mockResolvedValue(3);
		confirmMock.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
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
		confirmMock.mockResolvedValue(false);
		expect(await confirmAndLogout()).toBe(false);
		expect(confirmMock).toHaveBeenNthCalledWith(
			1,
			expect.objectContaining({
				message: "มี 1 ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?",
			})
		);
		expect(logout).not.toHaveBeenCalled();
		vi.mocked(hasUnsavedDraft).mockReturnValue(false);
	});
});
