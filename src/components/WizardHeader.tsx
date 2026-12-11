import { useDraftStore } from "@/stores/draft";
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
	const { fontScale, bumpFont } = useDraftStore();

	return (
		<div className="flex-shrink-0 border-b border-ink-100 bg-white">
			<div className="flex items-center gap-2.5 px-4 py-2.5 tablet:px-8 tablet:py-3">
				<button
					aria-label="ย้อนกลับ"
					className="flex h-8 w-8 flex-shrink-0 items-center justify-center text-ink-900"
					onClick={goBack}
				>
					<svg
						fill="none"
						height="20"
						stroke="currentColor"
						strokeWidth="2"
						viewBox="0 0 24 24"
						width="20"
					>
						<path d="M15 18l-6-6 6-6" />
					</svg>
				</button>
				<div className="min-w-0 flex-1">
					<div className="truncate text-sm font-bold text-ink-900 tablet:text-base">
						{title}
					</div>
					<div className="truncate text-[11px] text-ink-400 tablet:text-xs">
						{subtitle}
					</div>
				</div>
				<div className="flex flex-shrink-0 items-center gap-0.5 rounded-full border border-ink-100 bg-ink-50 px-1.5 py-1">
					<button
						aria-label="ลดขนาดตัวอักษร"
						className="h-[18px] w-[18px] text-[11px] font-bold text-ink-500"
						onClick={() => bumpFont(-0.1)}
					>
						&minus;
					</button>
					<span className="px-0.5 text-[9px] font-semibold text-ink-500">
						A {Math.round(fontScale * 100)}%
					</span>
					<button
						aria-label="เพิ่มขนาดตัวอักษร"
						className="h-[18px] w-[18px] text-xs font-bold text-ink-500"
						onClick={() => bumpFont(0.1)}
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
