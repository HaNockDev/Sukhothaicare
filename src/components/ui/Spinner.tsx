import { LoaderCircle } from "lucide-react";

import { cx } from "@/utils/cx";

export interface SpinnerProps {
	size?: "sm" | "md" | "lg";
	label?: string;
	className?: string;
}

const sizes = { sm: "size-4", md: "size-6", lg: "size-10" };

export function Spinner({ size = "md", label = "กำลังโหลด", className }: SpinnerProps) {
	return (
		<span className={cx("inline-flex items-center justify-center", className)} role="status">
			<LoaderCircle
				aria-hidden="true"
				className={cx("animate-spin text-accent-ink", sizes[size])}
			/>
			<span className="sr-only">{label}</span>
		</span>
	);
}
