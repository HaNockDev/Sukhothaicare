import type { ReactNode } from "react";

import { ChevronRight } from "lucide-react";

/** iOS "insetGrouped" list group: an optional uppercase caption above a white
 * rounded card, rows inside divided by hairlines — the Settings-app look,
 * reused for the approve queue, approve detail, and the profile screen. */
export function InsetList({ caption, children }: { caption?: string; children: ReactNode }) {
	return (
		<div>
			{caption && (
				<div className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
					{caption}
				</div>
			)}
			<div className="overflow-hidden rounded-xl bg-white shadow-card">{children}</div>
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
			className={`flex w-full items-center gap-2.5 px-3.5 py-3 text-left ${last ? "" : "border-b border-ink-100"}`}
			onClick={onClick}
		>
			{leading}
			<div className="min-w-0 flex-1">
				<div className="truncate text-[13.5px] font-semibold text-ink-900">{title}</div>
				{subtitle && (
					<div className="mt-0.5 truncate text-[11.5px] text-ink-400">{subtitle}</div>
				)}
			</div>
			{trailing}
			{chevron && (
				<ChevronRight
					className="flex-shrink-0"
					color="#C7C7CC"
					size={16}
					strokeWidth={2.5}
				/>
			)}
		</Tag>
	);
}
