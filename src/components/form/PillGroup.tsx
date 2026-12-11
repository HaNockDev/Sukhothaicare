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
					<button
						key={o.value}
						className={`rounded-full border px-3.5 py-2 text-[0.78125rem] font-semibold ${
							sel
								? "border-primary bg-primary text-white"
								: "border-ink-200 bg-white text-ink-700"
						}`}
						type="button"
						onClick={() => onChange(o.value)}
					>
						{o.label}
					</button>
				);
			})}
		</div>
	);
}
