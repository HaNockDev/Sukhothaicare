import type { JSX, ReactNode } from "react";

import { cx } from "@/utils/cx";

export type Tone = "neutral" | "danger" | "warning" | "success" | "info" | "accent";

export interface PillProps {
	tone: Tone;
	children: ReactNode;
	/** Leading dot, a second cue beside the colour. On by default. */
	dot?: boolean;
}

const toneClass: Record<Tone, string> = {
	neutral: "bg-well text-ink-2",
	danger: "bg-danger-tint text-danger-ink",
	warning: "bg-warning-tint text-warning-ink",
	success: "bg-success-tint text-success-ink",
	info: "bg-info-tint text-info-ink",
	accent: "bg-accent-tint text-accent-ink",
};

export function Pill({ tone, children, dot = true }: PillProps): JSX.Element {
	return (
		<span
			className={cx(
				"inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs leading-[1.6] font-semibold whitespace-nowrap",
				toneClass[tone]
			)}
		>
			{dot && (
				<span aria-hidden="true" className="size-[0.4375rem] rounded-full bg-current" />
			)}
			{children}
		</span>
	);
}
