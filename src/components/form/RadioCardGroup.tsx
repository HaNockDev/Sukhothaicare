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
					<button
						key={o.value}
						className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left ${
							sel
								? "border-[1.5px] border-primary bg-primary-tint"
								: "border-[1.5px] border-ink-100 bg-white"
						}`}
						type="button"
						onClick={() => onChange(o.value)}
					>
						<div className="flex-1 text-[13.5px] font-semibold text-ink-900">
							{o.label}
						</div>
						{sel ? (
							<svg
								fill="none"
								height="18"
								stroke="#0A6CBF"
								strokeWidth="2.4"
								viewBox="0 0 24 24"
								width="18"
							>
								<path d="M20 6L9 17l-5-5" />
							</svg>
						) : (
							<div className="h-[18px] w-[18px] rounded-full border-[1.5px] border-ink-200" />
						)}
					</button>
				);
			})}
		</div>
	);
}
