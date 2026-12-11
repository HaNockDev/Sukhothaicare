import { ChevronLeft } from "lucide-react";

import { useSettingsStore } from "@/stores/settings";
import { useGoBack } from "@/hooks/useGoBack";

interface Props {
	title: string;
	subtitle: string;
	backTo: string;
	/** current step index and total, drawn as a segmented progress bar (omit for static pages) */
	progress?: { current: number; total: number };
}

/**
 * Shared top bar for every wizard screen: back chevron, title/subtitle, and the
 * font-size stepper ("− A 100% A+") that mirrors the control already on
 * sukhothaicare.in.th. Keeping this one component is what makes "ปรับขนาด
 * ตัวอักษร" apply app-wide instead of being wired per-screen.
 */
export function WizardHeader({ title, subtitle, backTo, progress }: Props) {
	const goBack = useGoBack(backTo);
	const { fontSize, bumpFontSize } = useSettingsStore();

	return (
		<div className="shrink-0 border-b border-ink-100 bg-white">
			<div className="flex items-center gap-2.5 px-4 py-2.5 tablet:px-8 tablet:py-3">
				<button
					aria-label="ย้อนกลับ"
					className="flex h-8 w-8 shrink-0 items-center justify-center text-ink-900"
					onClick={goBack}
				>
					<ChevronLeft size={20} strokeWidth={2} />
				</button>
				<div className="min-w-0 flex-1">
					<div className="truncate text-sm font-bold text-ink-900 tablet:text-base">
						{title}
					</div>
					<div className="truncate text-[0.6875rem] text-ink-400 tablet:text-xs">
						{subtitle}
					</div>
				</div>
				<div className="flex shrink-0 items-center gap-0.5 rounded-full border border-ink-100 bg-ink-50 px-1.5 py-1">
					<button
						aria-label="ลดขนาดตัวอักษร"
						className="h-[1.125rem] w-[1.125rem] text-[0.6875rem] font-bold text-ink-500"
						onClick={() => bumpFontSize(-10)}
					>
						&minus;
					</button>
					<span className="px-0.5 text-[0.5625rem] font-semibold text-ink-500">
						A {fontSize}%
					</span>
					<button
						aria-label="เพิ่มขนาดตัวอักษร"
						className="h-[1.125rem] w-[1.125rem] text-xs font-bold text-ink-500"
						onClick={() => bumpFontSize(10)}
					>
						A+
					</button>
				</div>
			</div>
			{progress && (
				<div className="flex gap-1.5 px-4 pb-2.5 tablet:px-8">
					{Array.from({ length: progress.total }).map((_, i) => (
						<div
							key={i}
							className={`h-[5px] flex-1 rounded-full ${i < progress.current ? "bg-primary" : "bg-ink-100"}`}
						/>
					))}
				</div>
			)}
		</div>
	);
}
