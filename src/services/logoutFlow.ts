import { logout } from "@/services/auth";
import { syncAll } from "@/services/sync";
import { clearLocalData, countPendingHouseholds } from "@/services/localData";
import { askConfirm, type ConfirmOptions } from "@/stores/confirm";
import { hasUnsavedDraft } from "@/stores/draft";

// A survey in progress is lost on logout too, so it counts as one more.
async function pendingCount(): Promise<number> {
	return (await countPendingHouseholds()) + (hasUnsavedDraft() ? 1 : 0);
}

/**
 * Logs out after giving the user a chance to send unsynced households first.
 * `question` is asked when nothing is unsent; the unsent warnings replace it.
 * Returns false when the user cancels, true once the session and device data
 * are cleared.
 */
export async function confirmAndLogout(question?: ConfirmOptions): Promise<boolean> {
	let pending = await pendingCount();

	if (pending === 0 && question && !(await askConfirm(question))) return false;
	if (pending > 0) {
		const sendFirst = await askConfirm({
			title: "มีข้อมูลที่ยังไม่ได้ส่ง",
			message: `มี ${pending} ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?`,
			confirmLabel: "ส่งก่อน",
			cancelLabel: "ไม่ส่ง",
		});

		if (sendFirst) {
			await syncAll();
			pending = await pendingCount();
		}
	}
	if (pending > 0) {
		const discard = await askConfirm({
			title: "ออกจากระบบและลบข้อมูล",
			message: "ยังมีข้อมูลที่ไม่ได้ส่ง ถ้าออกจากระบบตอนนี้ ข้อมูลที่ยังไม่ส่งจะถูกลบจากเครื่องนี้",
			confirmLabel: "ลบและออก",
			tone: "danger",
		});

		if (!discard) return false;
	}
	await logout();
	await clearLocalData();

	return true;
}
