import { Check } from "lucide-react";

import { Clay } from "@/components/ui/Clay";
import { FieldWell } from "@/components/ui/Field";

/** a single checkbox row, optionally with a conditional "specify" input underneath */
export function CheckboxRow({
	label,
	checked,
	onToggle,
	note,
	noteValue,
	onNoteChange,
}: {
	label: string;
	checked: boolean;
	onToggle: () => void;
	note?: string;
	noteValue?: string;
	onNoteChange?: (v: string) => void;
}) {
	return (
		<div>
			<Clay
				as="button"
				className="flex min-h-[var(--tap)] items-center gap-2.5 rounded-clay-xs px-3 py-2.5 text-left text-ink"
				level={checked ? "well" : "raised-1"}
				pressable={!checked}
				radius="sm"
				slotClassName="w-full"
				type="button"
				onClick={onToggle}
			>
				<div
					className={`flex size-[17px] shrink-0 items-center justify-center rounded-[5px] ${checked ? "bg-accent text-on-accent" : "bg-well"}`}
				>
					{checked && <Check size={11} strokeWidth={3} />}
				</div>
				<span className="flex-1 text-[0.78125rem] text-ink-900">{label}</span>
			</Clay>
			{checked && note !== undefined && (
				<FieldWell className="mt-1.5 px-0! py-0!">
					<input
						className="min-w-0 flex-1 bg-transparent px-2.5 py-2 text-input text-ink outline-none"
						placeholder={note}
						value={noteValue ?? ""}
						onChange={(e) => onNoteChange?.(e.target.value)}
					/>
				</FieldWell>
			)}
		</div>
	);
}
