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
			<button
				className={`flex w-full items-center gap-2.5 rounded-xl border bg-white px-3 py-2.5 text-left ${
					checked ? "border-primary" : "border-ink-100"
				}`}
				type="button"
				onClick={onToggle}
			>
				<div
					className={`flex h-[17px] w-[17px] flex-shrink-0 items-center justify-center rounded-[5px] border-[1.5px] ${
						checked ? "border-primary bg-primary" : "border-ink-200 bg-white"
					}`}
				>
					{checked && (
						<svg
							fill="none"
							height="11"
							stroke="#fff"
							strokeWidth="3"
							viewBox="0 0 24 24"
							width="11"
						>
							<path d="M20 6L9 17l-5-5" />
						</svg>
					)}
				</div>
				<span className="flex-1 text-[12.5px] text-ink-900">{label}</span>
			</button>
			{checked && note !== undefined && (
				<input
					className="mt-1.5 box-border w-full rounded-[9px] border border-ink-200 px-2.5 py-2 text-[12.5px] text-ink-900"
					placeholder={note}
					value={noteValue ?? ""}
					onChange={(e) => onNoteChange?.(e.target.value)}
				/>
			)}
		</div>
	);
}
