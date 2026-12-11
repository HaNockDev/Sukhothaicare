/**
 * iOS UISegmentedControl look: a light-gray rounded track with the selected
 * segment rendered as a white pill with a soft shadow sitting on top of it.
 * Used for short, mutually-exclusive filter choices (Home's household
 * filter, Heatmap's data-source toggle) in place of a row of separate pill
 * buttons, which read more like a toolbar than a single control.
 */
export function SegmentedControl<T extends string>({
	options,
	value,
	onChange,
}: {
	options: { value: T; label: string; disabled?: boolean }[];
	value: T;
	onChange: (v: T) => void;
}) {
	return (
		<div className="inline-flex max-w-full gap-[2px] rounded-[10px] bg-ink-100 p-[2px]">
			{options.map((o) => {
				const active = o.value === value;

				return (
					<button
						key={o.value}
						className={`flex-1 rounded-[8px] px-2 py-1.5 text-[0.78125rem] font-semibold whitespace-nowrap transition-colors disabled:opacity-40 ${
							active ? "bg-white text-ink-900 shadow-card" : "text-ink-500"
						}`}
						disabled={o.disabled}
						onClick={() => onChange(o.value)}
					>
						{o.label}
					</button>
				);
			})}
		</div>
	);
}
