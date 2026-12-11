import { getProfile, isReviewer } from "@/services/authProfile";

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
			className={`flex flex-shrink-0 items-center gap-1 rounded-full border px-1.5 py-1 ${
				reviewer ? "border-brand/30 bg-brand/10" : "border-ink-100 bg-ink-50"
			}`}
		>
			<span
				className={`whitespace-nowrap text-[9.5px] font-semibold ${reviewer ? "text-brand" : "text-ink-600"}`}
			>
				สิทธิ์: {reviewer ? "ผู้ตรวจสอบ" : "ผู้สำรวจ"}
			</span>
		</div>
	);
}
