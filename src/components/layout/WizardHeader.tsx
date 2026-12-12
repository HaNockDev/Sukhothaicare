import { ChevronLeft } from "lucide-react";

import { FontSizeControl } from "@/components/ui/FontSizeControl";
import { useSettingsStore } from "@/stores/settings";
import { useGoBack } from "@/hooks/useGoBack";

interface Props {
	title: string;
	subtitle: string;
	backTo: string;
	/** Replaces the default back navigation, for a view that is a mode of the same page. */
	onBack?: () => void;
	/** current step index and total, drawn as a segmented progress bar (omit for static pages) */
	progress?: { current: number; total: number };
}

/**
 * Shared top bar for every wizard screen: back chevron, title/subtitle, and the
 * font-size stepper ("− A 100% A+") that mirrors the control already on
 * sukhothaicare.in.th. Keeping this one component is what makes "ปรับขนาด
 * ตัวอักษร" apply app-wide instead of being wired per-screen.
 */
export function WizardHeader({ title, subtitle, backTo, onBack, progress }: Props) {
	const goBack = useGoBack(backTo);
	const { fontSize, bumpFontSize } = useSettingsStore();

	return (
		<div className="shrink-0 bg-surface">
			<div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-2.5 tablet:px-8 tablet:py-3">
				<button
					aria-label="ย้อนกลับ"
					className="flex min-h-[var(--tap)] min-w-[var(--tap)] shrink-0 items-center justify-center text-ink-900"
					onClick={onBack ?? goBack}
				>
					<ChevronLeft size={20} strokeWidth={2} />
				</button>
				<div className="min-w-[8rem] flex-1">
					<div className="truncate text-sm font-bold text-ink-900 tablet:text-base">
						{title}
					</div>
					<div className="truncate text-[0.6875rem] text-ink-400 tablet:text-xs">
						{subtitle}
					</div>
				</div>
				<FontSizeControl
					max={140}
					min={80}
					step={10}
					value={fontSize}
					onChange={(next) => bumpFontSize(next > fontSize ? 10 : -10)}
				/>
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
