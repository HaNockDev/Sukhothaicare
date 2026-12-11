import { getProfile, isReviewer } from "@/services/authProfile";
import { Pill } from "@/components/ui/Pill";

/**
 * Item 2: "ควรมีการบอกว่ากำลังเข้ามาในสิทธิ์ของอะไร" — a small, always-visible
 * label for which accessRole the signed-in account has, next to the
 * online/font-size controls in Home.tsx's app bar. Reviewer accounts also
 * see "ตรวจสอบ"/"ผู้ใช้งาน" (admin) that a plain surveyor doesn't, so this
 * is a quick way to tell which kind of session you're in without having to
 * open the account/profile screen.
 */
export function RoleBadge() {
	const reviewer = isReviewer(getProfile());

	return (
		<Pill dot={false} tone={reviewer ? "accent" : "neutral"}>
			สิทธิ์: {reviewer ? "ผู้ตรวจสอบ" : "ผู้สำรวจ"}
		</Pill>
	);
}
