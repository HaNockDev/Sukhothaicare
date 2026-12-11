import { useRef } from "react";

import { FieldWell } from "@/components/ui/Field";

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
			<FieldWell className="px-0! py-0!">
				<input
					className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-input text-ink outline-none placeholder:text-ink-3 tablet:py-3"
					list={listId}
					placeholder={placeholder}
					value={value}
					onChange={(e) => onChange(e.target.value)}
				/>
			</FieldWell>
			<datalist id={listId}>
				{options.map((o) => (
					<option key={o} value={o} />
				))}
			</datalist>
		</>
	);
}
