import type { ReactNode } from "react";

import { Check } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { WizardHeader } from "./WizardHeader";

import { useGoBack } from "@/hooks/useGoBack";
import { Button } from "@/components/ui/Button";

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
		<div className="flex h-full flex-col bg-ground">
			<WizardHeader backTo={backTo} progress={progress} subtitle={subtitle} title={title} />
			{extra}
			{offlineNotice && (
				<div className="mx-4 mt-2.5 flex shrink-0 items-center gap-2 rounded-clay-xs bg-success-tint px-2.5 py-2 tablet:mx-8">
					<Check className="shrink-0 text-success-ink" size={15} strokeWidth={2.3} />
					<span className="text-[0.71875rem] text-success-ink">
						บันทึกในเครื่องแล้ว · ข้อมูลจะไม่หายแม้ไม่มีสัญญาณ
					</span>
				</div>
			)}
			<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 tablet:px-8 tablet:py-6">
				<div className="flex flex-col gap-4 tablet:mx-auto tablet:max-w-xl">{children}</div>
			</div>
			<div className="shrink-0 bg-surface px-4 py-3 pb-5 tablet:px-8">
				<div className="flex gap-2.5 tablet:mx-auto tablet:max-w-xl">
					<Button slotClassName="flex-1" variant="secondary" onClick={goBack}>
						ย้อนกลับ
					</Button>
					<Button slotClassName="flex-2" onClick={handleNext}>
						{nextLabel}
					</Button>
				</div>
			</div>
		</div>
	);
}
