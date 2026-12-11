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
 * Redesigned as a floating pill per the attached Material reference
 * ("floating toolbar" — a rounded bar with its own elevation, inset from
 * the screen edges, rather than a flush docked bar spanning full-width).
 * Deliberately kept *in normal flow* (flex-shrink-0 on the outer wrapper)
 * rather than `fixed` — it still reserves the same vertical space in
 * AppShell's layout as the old docked bar did, so every screen that
 * relies on that space (Home's FAB clearance, scroll padding on
 * ApproveList/AdminUsers/Heatmap) keeps working unchanged; only the
 * visual shape changed, not the layout contract.
 */
export function BottomNav({ active }: { active: Tab }) {
	const navigate = useNavigate();
	const visibleTabs = isReviewer(getProfile())
		? TABS
		: TABS.filter((t) => t.key !== "admin" && t.key !== "approve");

	return (
		<div className="shrink-0 px-3 pt-1 pb-[max(12px,env(safe-area-inset-bottom))] tablet:hidden">
			<Clay
				className="flex items-center justify-around px-2 py-1.5"
				level="floating"
				radius="lg"
			>
				{visibleTabs.map((t) => {
					const isActive = t.key === active;

					return (
						<button
							key={t.key}
							aria-current={isActive ? "page" : undefined}
							className={`flex min-h-[var(--tap)] flex-1 flex-col items-center justify-center gap-0.5 rounded-clay-xs py-1.5 ${
								isActive ? "bg-accent-tint text-accent-ink" : "text-ink-2"
							}`}
							onClick={() => navigate(t.to)}
						>
							<t.icon size={19} strokeWidth={2} />
							<span className="text-[0.5625rem] font-semibold">{t.label}</span>
						</button>
					);
				})}
			</Clay>
		</div>
	);
}
