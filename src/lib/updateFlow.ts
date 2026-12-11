import { flushDraftSave, hasUnsavedDraft, isDraftPersistenceOn } from "./store";

/**
 * Applies a waiting service-worker update (a full reload). A survey in
 * progress must survive the reload: the debounced draft write is awaited
 * first, and when drafts cannot be saved this session the update is refused
 * (it then applies on the next cold start). Returns true if it reloaded.
 */
export async function confirmAndUpdate(updateSW: (reloadPage?: boolean) => Promise<void>): Promise<boolean> {
  if (hasUnsavedDraft()) {
    if (!isDraftPersistenceOn()) {
      window.alert("ยังบันทึกแบบสำรวจไม่ได้ กรุณาส่งแบบสำรวจให้เสร็จก่อนอัปเดต");

      return false;
    }
    if (!window.confirm("มีแบบสำรวจที่ยังทำไม่เสร็จ ระบบบันทึกไว้แล้ว อัปเดตตอนนี้เลยไหม?")) return false;
  }
  await flushDraftSave();
  await updateSW(true);

  return true;
}
