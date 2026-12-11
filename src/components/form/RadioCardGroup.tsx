import { Check } from "lucide-react";

import { Clay } from "@/components/ui/Clay";

/** rows with a radio-circle on the right, single-select (surveyor role, house type, go-bag) */
export function RadioCardGroup<T extends string>({
	options,
	value,
	onChange,
}: {
	options: { value: T; label: string }[];
	value: T | null;
	onChange: (v: T) => void;
}) {
	return (
		<div className="flex flex-col gap-2 tablet:grid tablet:grid-cols-2 tablet:gap-3">
			{options.map((o) => {
				const sel = o.value === value;

				return (
					<Clay
						key={o.value}
						as="button"
						className={`flex min-h-[var(--tap)] items-center gap-3 rounded-clay-xs px-3.5 py-3 text-left ${sel ? "text-accent-ink" : "text-ink"}`}
						level={sel ? "well" : "raised-1"}
						pressable={!sel}
						radius="sm"
						type="button"
						onClick={() => onChange(o.value)}
					>
						<div className="flex-1 text-[0.84375rem] font-semibold">{o.label}</div>
						{sel ? (
							<Check className="text-accent" size={18} strokeWidth={2.4} />
						) : (
							<div className="size-[18px] rounded-full bg-well" />
						)}
					</Clay>
				);
			})}
		</div>
	);
}
