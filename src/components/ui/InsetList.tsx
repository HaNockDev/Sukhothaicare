import type { ReactNode } from "react";

import { ChevronRight } from "lucide-react";

import { Clay } from "@/components/ui/Clay";

/** iOS "insetGrouped" list group: an optional uppercase caption above a white
 * rounded card, rows inside divided by hairlines — the Settings-app look,
 * reused for the approve queue, approve detail, and the profile screen. */
export function InsetList({ caption, children }: { caption?: string; children: ReactNode }) {
	return (
		<div>
			{caption && (
				<div className="mb-1.5 px-1 text-[0.6875rem] font-semibold tracking-wide text-ink-400 uppercase">
					{caption}
				</div>
			)}
			<Clay className="overflow-hidden" level="raised-1" radius="md">
				{children}
			</Clay>
		</div>
	);
}

export function InsetListRow({
	leading,
	title,
	subtitle,
	trailing,
	chevron,
	onClick,
	last,
}: {
	leading?: ReactNode;
	title: ReactNode;
	subtitle?: ReactNode;
	trailing?: ReactNode;
	chevron?: boolean;
	onClick?: () => void;
	last?: boolean;
}) {
	const Tag = onClick ? "button" : "div";

	return (
		<Tag
			className={`flex min-h-[var(--tap)] w-full items-center gap-2.5 px-3.5 py-3 text-left ${last ? "" : "shadow-[inset_0_-1px_0_rgb(87_78_69_/_0.1)]"}`}
			onClick={onClick}
		>
			{leading}
			<div className="min-w-0 flex-1">
				<div className="truncate text-[0.84375rem] font-semibold text-ink-900">{title}</div>
				{subtitle && (
					<div className="mt-0.5 truncate text-[0.71875rem] text-ink-400">{subtitle}</div>
				)}
			</div>
			{trailing}
			{chevron && (
				<ChevronRight className="shrink-0" color="#C7C7CC" size={16} strokeWidth={2.5} />
			)}
		</Tag>
	);
}
