import type { JSX, ReactNode } from "react";

import { Clay } from "@/components/ui/Clay";
import { cx } from "@/utils/cx";

export interface StatTileProps {
	icon: ReactNode;
	value: ReactNode;
	unit?: string;
	label: string;
	tone?: "neutral" | "danger" | "warning" | "success" | "info";
}

const chipClass: Record<NonNullable<StatTileProps["tone"]>, string> = {
	neutral: "bg-well text-ink-2",
	danger: "bg-danger-tint text-danger-ink",
	warning: "bg-warning-tint text-warning-ink",
	success: "bg-success-tint text-success-ink",
	info: "bg-info-tint text-info-ink",
};

export function StatTile({
	icon,
	value,
	unit,
	label,
	tone = "neutral",
}: StatTileProps): JSX.Element {
	return (
		<Clay className="grid justify-items-start gap-y-1 p-4" level="raised-1" radius="lg">
			<span
				aria-hidden="true"
				className={cx(
					"mb-2 grid size-10 place-items-center rounded-clay-xs",
					chipClass[tone]
				)}
			>
				{icon}
			</span>
			<span className="flex max-w-full flex-wrap items-baseline gap-x-2 text-3xl leading-[1.1] font-bold tabular-nums">
				{value}
				{unit && (
					<small className="text-sm font-medium whitespace-nowrap text-ink-2">
						{unit}
					</small>
				)}
			</span>
			<span className="text-sm leading-[1.35] font-semibold text-ink-2">{label}</span>
		</Clay>
	);
}
