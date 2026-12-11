import type { ReactNode } from "react";

import { useNavigate } from "react-router-dom";

import { WizardHeader } from "./WizardHeader";

import { useGoBack } from "@/hooks/useGoBack";

interface Props {
	title: string;
	subtitle: string;
	backTo: string;
	nextTo: string;
	nextLabel: string;
	progress?: { current: number; total: number };
	/** extra bar under the progress (e.g. member tabs) */
	extra?: ReactNode;
	offlineNotice?: boolean;
	children: ReactNode;
	onNext?: () => boolean | void; // return false to block navigation
}

/**
 * Responsive layout shell shared by every wizard step.
 *
 * Mobile  (< 768px): edge-to-edge single column, exactly like the phone
 *   mockups on the Design canvas.
 * Tablet/iPad (>= 768px): the form is capped at a comfortable reading width
 *   and centered, with generous side margins — the same pattern iPad apps
 *   use (Settings, Mail compose) instead of stretching a phone form full-bleed
 *   across a 1024px screen.
 */
export function WizardShell({
	title,
	subtitle,
	backTo,
	nextTo,
	nextLabel,
	progress,
	extra,
	offlineNotice,
	children,
	onNext,
}: Props) {
	const navigate = useNavigate();
	const goBack = useGoBack(backTo);

	const handleNext = () => {
		const ok = onNext ? onNext() : true;

		if (ok !== false) navigate(nextTo);
	};

	return (
		<div className="flex h-full flex-col bg-ink-50">
			<WizardHeader backTo={backTo} progress={progress} subtitle={subtitle} title={title} />
			{extra}
			{offlineNotice && (
				<div className="mx-4 mt-2.5 flex flex-shrink-0 items-center gap-2 rounded-xl border border-success/30 bg-success-bg px-2.5 py-2 tablet:mx-8">
					<svg
						className="flex-shrink-0"
						fill="none"
						height="15"
						stroke="#15803D"
						strokeWidth="2.3"
						viewBox="0 0 24 24"
						width="15"
					>
						<path d="M20 6L9 17l-5-5" />
					</svg>
					<span className="text-[11.5px] text-success">
						บันทึกในเครื่องแล้ว · ข้อมูลจะไม่หายแม้ไม่มีสัญญาณ
					</span>
				</div>
			)}
			<div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-4 tablet:px-8 tablet:py-6">
				<div className="flex flex-col gap-4 tablet:mx-auto tablet:max-w-xl">{children}</div>
			</div>
			<div className="flex-shrink-0 border-t border-ink-100 bg-white px-4 py-3 pb-5 tablet:px-8">
				<div className="flex gap-2.5 tablet:mx-auto tablet:max-w-xl">
					<button
						className="flex-1 rounded-xl border border-ink-100 bg-white py-3 text-[13.5px] font-semibold text-ink-700"
						onClick={goBack}
					>
						ย้อนกลับ
					</button>
					<button
						className="flex-[2] rounded-xl bg-primary py-3 text-[13.5px] font-bold text-white"
						onClick={handleNext}
					>
						{nextLabel}
					</button>
				</div>
			</div>
		</div>
	);
}
