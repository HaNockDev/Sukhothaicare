import { useNavigate } from "react-router-dom";

import { getProfile, isReviewer } from "@/services/authProfile";

type Tab = "home" | "heatmap" | "approve" | "admin";

const ITEMS: { key: Tab; to: string; label: string; icon: React.ReactNode }[] = [
	{
		key: "home",
		to: "/",
		label: "หน้าแรก",
		icon: <path d="M3 10l9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V10z" />,
	},
	{
		key: "heatmap",
		to: "/heatmap",
		label: "แผนที่",
		icon: <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z" />,
	},
	{
		key: "approve",
		to: "/approve",
		label: "ตรวจสอบ",
		icon: <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />,
	},
	{
		key: "admin",
		to: "/admin/users",
		label: "ผู้ใช้งาน",
		icon: (
			<path d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-3.13a4 4 0 10-4-4 4 4 0 004 4zm6 0a4 4 0 10-3.2-6.4" />
		),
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
export function TabletSidebar({ active }: { active: Tab }) {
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
		<div className="hidden h-full w-[240px] flex-shrink-0 flex-col border-r border-ink-100 bg-ink-50 tablet:flex">
			<div className="flex items-center gap-2.5 px-4 pb-4 pt-5">
				<div className="h-8 w-8 flex-shrink-0 rounded-full bg-brand" />
				<div className="min-w-0">
					<div className="truncate text-[15px] font-bold leading-tight text-ink-900">
						Sukhothaicare
					</div>
					<div className="truncate text-[10.5px] leading-tight text-ink-400">
						กลุ่มเปราะบาง
					</div>
				</div>
			</div>

			<div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-3">
				{visibleItems.map((item) => {
					const isActive = item.key === active;

					return (
						<button
							key={item.key}
							className={`flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-left ${
								isActive ? "bg-primary-tint text-primary" : "text-ink-700"
							}`}
							onClick={() => navigate(item.to)}
						>
							<svg
								className="flex-shrink-0"
								fill="none"
								height="19"
								stroke="currentColor"
								strokeWidth={isActive ? 2.4 : 2}
								viewBox="0 0 24 24"
								width="19"
							>
								{item.icon}
							</svg>
							<span
								className={`text-[13.5px] ${isActive ? "font-bold" : "font-medium"}`}
							>
								{item.label}
							</span>
						</button>
					);
				})}
			</div>

			<button
				className="flex flex-shrink-0 items-center gap-2.5 border-t border-ink-100 px-4 py-3 text-left"
				onClick={() => navigate("/register")}
			>
				<div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
					{profile?.firstName?.charAt(0) ?? "?"}
				</div>
				<div className="min-w-0">
					<div className="truncate text-[12.5px] font-semibold text-ink-900">
						{profile ? `${profile.firstName} ${profile.lastName}` : "บัญชีของฉัน"}
					</div>
					<div className="text-[10.5px] text-ink-400">ดูโปรไฟล์</div>
				</div>
			</button>
		</div>
	);
}
