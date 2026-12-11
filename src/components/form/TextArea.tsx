export function TextArea({
	value,
	onChange,
	placeholder,
	rows = 3,
}: {
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	rows?: number;
}) {
	return (
		<textarea
			className="box-border w-full resize-none rounded-xl border border-ink-200 px-3 py-2.5 text-[13px] text-ink-900"
			placeholder={placeholder}
			rows={rows}
			value={value}
			onChange={(e) => onChange(e.target.value)}
		/>
	);
}
