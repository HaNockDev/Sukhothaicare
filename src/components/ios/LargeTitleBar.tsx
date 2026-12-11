import type { ReactNode } from "react";

import { getProfile } from "@/services/authProfile";
import appLogo from "@/assets/login-logo-framed.jpg";

/**
 * App bar, redesigned per the attached reference (a blue, rounded-bottom
 * "hero" card — logo, greeting + name, notification bell) — item 3 of the
 * nav/app-bar redesign request, applied app-wide rather than to one
 * screen, since every top-level screen (Main/Heatmap/ApproveList/
 * AdminUsers) already shared this one component for its header.
 *
 * `greeting` is home-screen-only ("สวัสดี, <ชื่อ>" instead of a page
 * title) — every other screen keeps showing what screen you're on
 * (title/subtitle) rather than a greeting repeated on every page, while
 * still picking up the same blue hero chrome (logo, bell) for a
 * consistent look across the app. `trailing` keeps carrying whatever
 * small accessory pills a screen needs next to the bell (RoleBadge,
 * OnlineStatusPill, the font-size stepper) — unchanged from before, they
 * already render as light pills that read fine against the blue card.
 *
 * The bell is decorative for now: there's no notifications feature or
 * backend behind it yet, so it carries no badge/count rather than
 * fabricating one — it exists purely to match the reference's visual
 * language, and is a natural place to wire up real notifications later.
 */
export function LargeTitleBar({
	title,
	subtitle,
	trailing,
	greeting,
}: {
	title: string;
	subtitle?: string;
	trailing?: ReactNode;
	greeting?: boolean;
}) {
	const profile = getProfile();
	const displayTitle = greeting && profile ? `สวัสดี, ${profile.firstName}` : title;

	return (
		<div className="flex-shrink-0 rounded-b-[28px] bg-primary px-4 pb-4 pt-4 shadow-lg tablet:px-8 tablet:pb-5 tablet:pt-5">
			<div className="mb-3 flex items-center justify-between gap-2">
				<div className="flex min-w-0 items-center gap-2">
					<img
						alt=""
						className="h-9 w-9 flex-shrink-0 rounded-xl object-cover shadow-card"
						src={appLogo}
					/>
					<div className="truncate text-[10.5px] font-semibold tracking-wide text-white/70">
						Sukhothaicare
					</div>
				</div>
				<div className="flex flex-shrink-0 items-center gap-1.5">
					{trailing}
					<button
						aria-label="การแจ้งเตือน"
						className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/15"
					>
						<svg
							fill="none"
							height="16"
							stroke="white"
							strokeLinecap="round"
							strokeLinejoin="round"
							strokeWidth="2"
							viewBox="0 0 24 24"
							width="16"
						>
							<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
							<path d="M13.73 21a2 2 0 01-3.46 0" />
						</svg>
					</button>
				</div>
			</div>
			<div className="min-w-0">
				<div className="truncate text-[20px] font-bold leading-tight tracking-tight text-white">
					{displayTitle}
				</div>
				{subtitle && (
					<div className="mt-0.5 truncate text-[12.5px] text-white/75">{subtitle}</div>
				)}
			</div>
		</div>
	);
}
