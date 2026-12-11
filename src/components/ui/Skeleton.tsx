import type { JSX } from "react";

import { Clay } from "@/components/ui/Clay";
import { cx } from "@/utils/cx";

export interface SkeletonProps {
	className?: string;
	lines?: number;
}

/** Static well tint. The soft pulse is a loader, and is dropped under reduced motion. */
export function Skeleton({ className, lines = 1 }: SkeletonProps): JSX.Element {
	return (
		<div aria-hidden="true" className={cx("grid gap-2 motion-safe:animate-pulse", className)}>
			{Array.from({ length: Math.max(1, lines) }, (_, i) => (
				<Clay
					key={i}
					level="well"
					radius="xs"
					slotClassName={cx("h-4", lines > 1 && i === lines - 1 && "w-3/5")}
				/>
			))}
		</div>
	);
}
