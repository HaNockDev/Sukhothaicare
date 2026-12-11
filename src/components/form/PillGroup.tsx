import { Chip } from "@/components/ui/Chip";

/** pill chips, single-select (used for access type, insurance type, etc.) */
export function PillGroup<T extends string>({
	options,
	value,
	onChange,
}: {
	options: { value: T; label: string }[];
	value: T | null;
	onChange: (v: T) => void;
}) {
	return (
		<div className="flex flex-wrap gap-2">
			{options.map((o) => {
				const sel = o.value === value;

				return (
					<Chip
						key={o.value}
						selected={sel}
						onSelectedChange={(next) => next && onChange(o.value)}
					>
						{o.label}
					</Chip>
				);
			})}
		</div>
	);
}
