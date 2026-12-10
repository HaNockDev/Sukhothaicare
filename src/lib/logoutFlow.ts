import { logout } from "./auth";
import { trySyncPendingHouseholds } from "./db";
import { uploadPendingPhotos } from "./photos";
import { clearLocalData, countPendingHouseholds } from "./localData";

/**
 * Logs out after giving the user a chance to send unsynced households first.
 * Returns false when the user cancels, true once the session and device data
 * are cleared.
 */
export async function confirmAndLogout(): Promise<boolean> {
  let pending = await countPendingHouseholds();
  if (pending > 0) {
    if (window.confirm(`มี ${pending} ครัวเรือนที่ยังไม่ได้ส่งขึ้นเซิร์ฟเวอร์ ส่งก่อนออกจากระบบไหม?`)) {
      await trySyncPendingHouseholds();
      await uploadPendingPhotos();
      pending = await countPendingHouseholds();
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
