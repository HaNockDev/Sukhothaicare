import type { JSX, ReactNode } from "react";

import { AlertCircle, AlertTriangle, CheckCircle, Info } from "lucide-react";

import { Clay } from "@/components/ui/Clay";
import { cx } from "@/utils/cx";

export interface AlertProps {
	tone: "danger" | "warning" | "success" | "info";
	title?: string;
	children: ReactNode;
	action?: ReactNode;
}

const toneClass = {
	danger: "bg-danger-tint text-danger-ink",
	warning: "bg-warning-tint! text-warning-ink",
	success: "bg-success-tint! text-success-ink",
	info: "bg-info-tint! text-info-ink",
} as const;

const toneIcon = {
	danger: AlertCircle,
	warning: AlertTriangle,
	success: CheckCircle,
	info: Info,
} as const;

export function Alert({ tone, title, children, action }: AlertProps): JSX.Element {
	const Icon = toneIcon[tone];

	return (
		<Clay
			className={cx("flex items-start gap-3 p-4", toneClass[tone])}
			level="flat"
			radius="md"
			role={tone === "danger" ? "alert" : "status"}
		>
			<Icon aria-hidden="true" className="mt-0.5 shrink-0" size={20} />
			<div className="min-w-0 flex-1">
				{title && <p className="text-base leading-snug font-bold">{title}</p>}
				<div className={cx("text-sm leading-relaxed", title && "mt-0.5")}>{children}</div>
				{action && <div className="mt-3">{action}</div>}
			</div>
		</Clay>
	);
}
