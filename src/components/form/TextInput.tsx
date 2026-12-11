import { FieldWell } from "@/components/ui/Field";

export function TextInput({
	value,
	onChange,
	placeholder,
	type = "text",
	className,
	disabled,
}: {
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	type?: "text" | "password";
	/** Overrides the default border/radius styling for a one-off screen (e.g. the pill-style Login form) without touching every other TextInput in the app. */
	className?: string;
	/** Read-only display styled like the rest of the form (e.g. phone in the "บัญชีของฉัน" edit screen, which isn't self-editable — see auth routes' PATCH /auth/me comment). */
	disabled?: boolean;
}) {
	return (
		<FieldWell className={className} disabled={disabled}>
			<input
				autoComplete={type === "password" ? "current-password" : undefined}
				className={
					"min-w-0 flex-1 bg-transparent px-3 py-2.5 text-input text-ink outline-none placeholder:text-ink-3 tablet:py-3"
				}
				disabled={disabled}
				placeholder={placeholder}
				type={type}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
		</FieldWell>
	);
}
