import type { JSX, ReactNode } from "react";

import { Clay } from "@/components/ui/Clay";

export interface CardProps {
	as?: "div" | "section" | "article";
	padding?: "md" | "lg";
	children: ReactNode;
	className?: string;
}

export function Card({ as = "div", padding = "md", children, className }: CardProps): JSX.Element {
	return (
		<Clay
			as={as}
			className={padding === "lg" ? "p-5" : "p-4"}
			level="raised-1"
			radius="md"
			slotClassName={className}
		>
			{children}
		</Clay>
	);
}
