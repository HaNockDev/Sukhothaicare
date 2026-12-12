import { House, Map as MapIcon, SquareCheckBig, Users, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getProfile, isReviewer } from "@/services/authProfile";
import { Clay } from "@/components/ui/Clay";

type Tab = "home" | "heatmap" | "approve" | "admin" | "account";

const ITEMS: { key: Tab; to: string; label: string; icon: LucideIcon }[] = [
	{
		key: "home",
		to: "/",
		label: "หน้าแรก",
		icon: House,
	},
	{
		key: "heatmap",
		to: "/heatmap",
		label: "แผนที่",
		icon: MapIcon,
	},
	{
		key: "approve",
		to: "/approve",
		label: "ตรวจสอบ",
		icon: SquareCheckBig,
	},
	{
		key: "admin",
		to: "/admin/users",
		label: "ผู้ใช้งาน",
		icon: Users,
	},
];

/**
 * iPad gets its own navigation shape, not a stretched phone layout (item 1):
 * a persistent left sidebar, the same structural pattern as Mail, Notes and
 * Settings on iPad — a fixed column of destinations that's always visible,
 * with the current one tinted, instead of a bottom tab bar that only makes
 * sense on a one-hand phone. Mobile keeps BottomNav; this renders only at
 * the `tablet:` breakpoint (see AppShell, which picks one or the other).
 */
export function SideRail({ active }: { active: Tab }) {
	const navigate = useNavigate();
	const profile = getProfile();
	// "admin" (approve/reject registrations) and "approve" (approve/reject a
	// submitted household) are both reviewer-only — a surveyor can add/edit/
	// delete their own survey data but was never meant to approve anything
	// (item 5's explicit feedback). See BottomNav's own copy of this note.
	const visibleItems = isReviewer(profile)
		? ITEMS
		: ITEMS.filter((item) => item.key !== "admin" && item.key !== "approve");

	return (
		<aside
			className="hidden h-full w-60 shrink-0 flex-col bg-ground tablet:flex"
			data-app="scf"
		>
			<div className="flex items-center gap-3 px-4 pt-5 pb-4">
				<div className="flex size-10 shrink-0 items-center justify-center rounded-clay-xs bg-accent font-bold text-on-accent">
					S
				</div>
				<div className="min-w-0">
					<div className="text-[0.9375rem] leading-tight font-bold break-words text-ink">
						Sukhothaicare
					</div>
					<div className="text-[0.65625rem] leading-tight break-words text-ink-2">
						กลุ่มเปราะบาง
					</div>
				</div>
			</div>

			<div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3">
				{visibleItems.map((item) => {
					const isActive = item.key === active;

					return (
						<Clay
							key={item.key}
							as="button"
							className={`flex min-h-[var(--tap)] items-center gap-2.5 rounded-clay-xs px-3 py-2 text-left ${
								isActive ? "text-accent-ink" : "text-ink-2"
							}`}
							level={isActive ? "well" : "flat"}
							pressable={!isActive}
							radius="xs"
							slotClassName="w-full"
							onClick={() => navigate(item.to)}
						>
							<item.icon
								className="shrink-0"
								size={19}
								strokeWidth={isActive ? 2.4 : 2}
							/>
							<span
								className={`text-[0.84375rem] ${isActive ? "font-bold" : "font-medium"}`}
							>
								{item.label}
							</span>
						</Clay>
					);
				})}
			</div>

			<button
				aria-current={active === "account" ? "page" : undefined}
				className={`mt-1 flex min-h-[var(--tap)] shrink-0 items-center gap-2.5 px-4 py-3 text-left hover:bg-well ${active === "account" ? "bg-well" : ""}`}
				onClick={() => navigate("/register")}
			>
				<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[0.6875rem] font-bold text-on-accent">
					{profile?.firstName?.charAt(0) ?? "?"}
				</div>
				<div className="min-w-0">
					<div className="truncate text-[0.78125rem] font-semibold text-ink">
						{profile ? `${profile.firstName} ${profile.lastName}` : "บัญชีของฉัน"}
					</div>
					<div className="text-[0.65625rem] text-ink-3">ดูโปรไฟล์</div>
				</div>
			</button>
		</aside>
	);
}
