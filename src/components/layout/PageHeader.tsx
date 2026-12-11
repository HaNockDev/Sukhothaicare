import type { ReactNode } from "react";

import { Bell } from "lucide-react";

import { getProfile } from "@/services/authProfile";
import appLogo from "@/assets/login-logo-framed.jpg";
import { Clay } from "@/components/ui/Clay";

/**
 * App bar, redesigned per the attached reference (a blue, rounded-bottom
 * "hero" card — logo, greeting + name, notification bell) — item 3 of the
 * nav/app-bar redesign request, applied app-wide rather than to one
 * screen, since every top-level screen (Home/Heatmap/ApproveList/
 * AdminUsers) already shared this one component for its header.
 *
 * `greeting` is home-screen-only ("สวัสดี, <ชื่อ>" instead of a page
 * title) — every other screen keeps showing what screen you're on
 * (title/subtitle) rather than a greeting repeated on every page, while
 * still picking up the same blue hero chrome (logo, bell) for a
 * consistent look across the app. `trailing` keeps carrying whatever
 * small accessory pills a screen needs next to the bell (RoleBadge,
 * SyncStatus, the font-size stepper) — unchanged from before, they
 * already render as light pills that read fine against the blue card.
 *
 * The bell is decorative for now: there's no notifications feature or
 * backend behind it yet, so it carries no badge/count rather than
 * fabricating one — it exists purely to match the reference's visual
 * language, and is a natural place to wire up real notifications later.
 */
export function PageHeader({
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
		<Clay
			as="header"
			className="bg-surface px-4 pt-4 pb-4 tablet:px-8 tablet:pt-5 tablet:pb-5"
			level="raised-1"
			radius="md"
			slotClassName="shrink-0"
		>
			<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
				<div className="flex min-w-0 flex-1 basis-9 items-center gap-2">
					<img
						alt=""
						className="h-9 w-9 shrink-0 rounded-clay-xs object-cover"
						src={appLogo}
					/>
					<div className="text-[0.65625rem] font-semibold tracking-wide text-ink-2">
						Sukhothaicare
					</div>
				</div>
				<div className="ml-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-1.5">
					{trailing}
					<button
						aria-label="การแจ้งเตือน"
						className="flex min-h-[var(--tap)] min-w-[var(--tap)] shrink-0 items-center justify-center rounded-clay-xs bg-well text-ink"
					>
						<Bell size={16} strokeWidth={2} />
					</button>
				</div>
			</div>
			<div className="min-w-0">
				<div className="text-[1.25rem] leading-tight font-bold tracking-tight break-words text-ink">
					{displayTitle}
				</div>
				{subtitle && (
					<div className="mt-0.5 text-[0.78125rem] break-words text-ink-2">
						{subtitle}
					</div>
				)}
			</div>
		</Clay>
	);
}
