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
			<div className="mb-1 text-[0.8125rem] font-bold text-ink-900">
				{title}
				{required && <span className="text-danger"> *</span>}
			</div>
			{hint && <div className="mb-2 text-[0.6875rem] text-ink-400">{hint}</div>}
			{children}
		</div>
	);
}
