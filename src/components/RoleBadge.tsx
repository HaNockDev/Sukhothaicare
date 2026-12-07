import { getProfile, isReviewer } from "../lib/authProfile";

/**
 * Item 2: "ควรมีการบอกว่ากำลังเข้ามาในสิทธิ์ของอะไร" — a small, always-visible
 * label for which accessRole the signed-in account has, next to the
 * online/font-size controls in Main.tsx's app bar. Reviewer accounts also
 * see "ตรวจสอบ"/"ผู้ใช้งาน" (admin) that a plain surveyor doesn't, so this
 * is a quick way to tell which kind of session you're in without having to
 * open the account/profile screen.
 */
export function RoleBadge() {
  const reviewer = isReviewer(getProfile());
  return (
    <div
      className={`flex items-center gap-1 flex-shrink-0 rounded-full px-1.5 py-1 border ${
        reviewer ? "bg-brand/10 border-brand/30" : "bg-ink-50 border-ink-100"
      }`}
    >
      <span className={`text-[9.5px] font-semibold whitespace-nowrap ${reviewer ? "text-brand" : "text-ink-600"}`}>
        สิทธิ์: {reviewer ? "ผู้ตรวจสอบ" : "ผู้สำรวจ"}
      </span>
    </div>
  );
}
