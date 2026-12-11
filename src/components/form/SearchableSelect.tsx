import { useState } from "react";

/**
 * Typeahead select: a text input that filters a custom, self-rendered
 * dropdown list as you type, and sets a *code* on selecting a row (not
 * the typed text itself) — for closed datasets with a code/name split
 * (จังหวัด/อำเภอ/ตำบล) where a free-text field like AutocompleteInput
 * above would let someone save a typo or an unmatched code.
 *
 * Why not reuse <select>/<datalist> for this (items 3 & 4): a native
 * <select>'s open dropdown is drawn by the OS, not the page — Tailwind's
 * text-input on the closed trigger (ThaiAddressPicker's old selectClass)
 * never reached the actual option *list*, which some Android browsers
 * still render at a tiny OS-default size regardless of page CSS. This
 * list is a plain <div>, styled the same way as every other list in the
 * app, so its text size is 100% ours to control.
 */
export function SearchableSelect({
	value,
	onChange,
	options,
	placeholder,
	disabled,
	disabledPlaceholder,
}: {
	value: string | null;
	onChange: (code: string | null) => void;
	options: { code: string; name: string }[];
	placeholder?: string;
	disabled?: boolean;
	disabledPlaceholder?: string;
}) {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const selected = options.find((o) => o.code === value) ?? null;

	const filtered =
		query.trim() === ""
			? options
			: options.filter((o) => o.name.toLowerCase().includes(query.trim().toLowerCase()));

	return (
		<div className="relative">
			<input
				className="box-border w-full rounded-xl border border-ink-200 bg-white px-3 py-2.5 text-input text-ink-900 disabled:bg-ink-50 disabled:text-ink-400 tablet:py-3"
				disabled={disabled}
				placeholder={disabled ? disabledPlaceholder : placeholder}
				value={open ? query : (selected?.name ?? "")}
				onBlur={() => {
					// Delay so a click on an option (onMouseDown below) registers
					// before the list unmounts — a plain onBlur-triggered close
					// would beat the click's onClick handler.
					setTimeout(() => setOpen(false), 120);
				}}
				onChange={(e) => setQuery(e.target.value)}
				onFocus={() => {
					setQuery("");
					setOpen(true);
				}}
			/>
			{open && !disabled && (
				<div className="absolute right-0 left-0 z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-ink-200 bg-white py-1 shadow-lg">
					{filtered.length === 0 ? (
						<div className="px-3 py-2.5 text-[0.8125rem] text-ink-400">
							ไม่พบรายการที่ตรงกัน
						</div>
					) : (
						filtered.map((o) => (
							<button
								key={o.code}
								className={`w-full px-3 py-2.5 text-left text-[0.84375rem] ${
									o.code === value
										? "bg-primary-tint font-semibold text-primary"
										: "text-ink-900"
								}`}
								type="button"
								onMouseDown={(e) => {
									e.preventDefault();
									onChange(o.code);
									setQuery("");
									setOpen(false);
								}}
							>
								{o.name}
							</button>
						))
					)}
				</div>
			)}
		</div>
	);
}
