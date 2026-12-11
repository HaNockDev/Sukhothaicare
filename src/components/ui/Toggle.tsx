import { Clay } from "@/components/ui/Clay";
import { cx } from "@/utils/cx";

export interface ToggleProps {
	checked: boolean;
	className?: string;
	label: string;
	description?: string;
	onChange: (checked: boolean) => void;
}

export function Toggle({ checked, className, label, description, onChange }: ToggleProps) {
	return (
		<div className={cx("flex items-center justify-between gap-4", className)}>
			<div>
				<div className="font-semibold text-ink">{label}</div>
				{description && <div className="mt-1 text-sm text-ink-2">{description}</div>}
			</div>
			<label className="relative inline-flex min-h-[var(--tap)] min-w-[var(--tap)] cursor-pointer items-center">
				<input
					aria-label={label}
					checked={checked}
					className="peer sr-only"
					role="switch"
					type="checkbox"
					onChange={(event) => onChange(event.currentTarget.checked)}
				/>
				<Clay
					aria-hidden="true"
					className={cx(
						"h-7 w-12 rounded-full p-1 transition-colors",
						checked ? "bg-accent-strong" : "bg-well"
					)}
					level="well"
					radius="lg"
					slotClassName="peer-focus-visible:outline-2 peer-focus-visible:outline-focus peer-focus-visible:outline-offset-2"
				/>
				<span
					className={cx(
						"pointer-events-none absolute left-1 h-5 w-5 rounded-full bg-surface-hi shadow-[var(--sh-r2),var(--in-r2)] transition-transform",
						checked && "translate-x-5"
					)}
				/>
			</label>
		</div>
	);
}
