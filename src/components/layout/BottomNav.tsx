import { House, Map as MapIcon, SquareCheckBig, User, Users, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { getProfile, isReviewer } from "@/services/authProfile";
import { Clay } from "@/components/ui/Clay";

type Tab = "home" | "heatmap" | "approve" | "admin" | "account";

const TABS: { key: Tab; to: string; label: string; icon: LucideIcon }[] = [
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
	{
		// The only way to log out: SideRail's bottom profile button
		// already routes here (/register doubles as "my account" once
		// approved — see Register.tsx), but mobile had no equivalent entry
		// point into that screen at all, so there was no way to sign out from
		// a phone.
		key: "account",
		to: "/register",
		label: "บัญชี",
		icon: User,
	},
];

/**
 * Shared bottom navigation (mobile only — tablet uses the master-detail side
 * panes already built into Home/ApproveList instead). "admin" (approve/
 * reject new อสม./อปพร. registrations) and "approve" (approve/reject a
 * submitted household) both only show for a reviewer account — a plain
 * surveyor can add/edit/delete their own survey data but was never meant
 * to approve anything (item 5's explicit feedback). RequireReviewer
 * blocks both routes themselves too, this just keeps a surveyor from
 * seeing tabs that would bounce them straight back out.
 *
 * Floats over the bottom of the screen: the screen's own background runs
 * down behind it. AppShell measures this element (data-shell="bottom") into
 * --shell-bottom so screens can pad their scroll areas clear of it.
 */
export function BottomNav({ active }: { active: Tab }) {
	const navigate = useNavigate();
	const visibleTabs = isReviewer(getProfile())
		? TABS
		: TABS.filter((t) => t.key !== "admin" && t.key !== "approve");

	return (
		<div
			className="pointer-events-none absolute inset-x-0 bottom-0 z-1050 flex justify-center px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] tablet:hidden"
			data-shell="bottom"
		>
			<Clay
				className="flex items-stretch gap-1.5 p-1.5"
				level="floating"
				radius="md"
				slotClassName="pointer-events-auto w-full max-w-md"
			>
				{visibleTabs.map((t) => {
					const isActive = t.key === active;

					return (
						<button
							key={t.key}
							aria-current={isActive ? "page" : undefined}
							className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-clay-sm px-1 py-1.5 [corner-shape:squircle] ${
								isActive
									? "bg-well text-accent-ink shadow-[var(--in-well)]"
									: "text-ink-2 hover:bg-surface-hi"
							}`}
							onClick={() => navigate(t.to)}
						>
							<t.icon size={22} strokeWidth={2} />
							<span className="text-[clamp(11px,0.75rem,14px)] leading-tight font-semibold whitespace-nowrap">
								{t.label}
							</span>
						</button>
					);
				})}
			</Clay>
		</div>
	);
}
