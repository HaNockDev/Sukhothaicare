import { useRef } from "react";

let autocompleteIdSeq = 0;

/**
 * Free-text input with a suggestion dropdown, backed by the native
 * <datalist> element — gives real autocomplete behavior (type to filter,
 * arrow keys, tap a suggestion) on both mobile and iPad keyboards without a
 * custom popover component. Used for "โรงพยาบาล" (item 7): staff can still
 * type a hospital not in the list, but common ones are one tap away.
 */
export function AutocompleteInput({
	value,
	onChange,
	options,
	placeholder,
}: {
	value: string;
	onChange: (v: string) => void;
	options: string[];
	placeholder?: string;
}) {
	// eslint-disable-next-line react-hooks/refs -- stable per-instance id, ref read once; changing it would change the generated ids
	const listId = useRef(`ac-list-${autocompleteIdSeq++}`).current;

	return (
		<>
			<input
				className="box-border w-full rounded-xl border border-ink-200 px-3 py-2.5 text-[13px] text-ink-900 tablet:py-3 tablet:text-sm"
				list={listId}
				placeholder={placeholder}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
			<datalist id={listId}>
				{options.map((o) => (
					<option key={o} value={o} />
				))}
			</datalist>
		</>
	);
}
