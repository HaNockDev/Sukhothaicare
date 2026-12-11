import { logout } from "@/services/auth";
import { syncAll } from "@/services/sync";
import { clearLocalData, countPendingHouseholds } from "@/services/localData";
import { hasUnsavedDraft } from "@/stores/draft";

// A survey in progress is lost on logout too, so it counts as one more.
async function pendingCount(): Promise<number> {
	return (await countPendingHouseholds()) + (hasUnsavedDraft() ? 1 : 0);
}

/**
 * Logs out after giving the user a chance to send unsynced households first.
 * Returns false when the user cancels, true once the session and device data
 * are cleared.
 */
export async function confirmAndLogout(): Promise<boolean> {
	let pending = await pendingCount();

	if (pending > 0) {
		if (window.confirm(`มี ${pending} ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?`)) {
			await syncAll();
			pending = await pendingCount();
		}
	}
	if (pending > 0) {
		if (!window.confirm("ยังส่งไม่สำเร็จ ถ้าออกจากระบบตอนนี้ ข้อมูลที่ยังไม่ส่งจะถูกลบจากเครื่องนี้ ยืนยันไหม?")) {
			return false;
		}
	}
	await logout();
	await clearLocalData();

	return true;
}
