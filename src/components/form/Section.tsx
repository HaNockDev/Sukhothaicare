import type { ReactNode } from "react";

export function Section({
	title,
	hint,
	required,
	children,
}: {
	title: string;
	hint?: string;
	required?: boolean;
	children: ReactNode;
}) {
	return (
		<div>
			<div className="mb-1 text-[13px] font-bold text-ink-900">
				{title}
				{required && <span className="text-danger"> *</span>}
			</div>
			{hint && <div className="mb-2 text-[11px] text-ink-400">{hint}</div>}
			{children}
		</div>
	);
}
