import { FieldWell } from "@/components/ui/Field";

const BARE_WELL = "bg-transparent! p-0! [box-shadow:none]!";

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
	/** Replaces the default fill/padding of the <input> itself (the well drops its own) for a one-off screen (e.g. the pill-style Login form) without touching every other TextInput in the app. */
	className?: string;
	/** Read-only display styled like the rest of the form (e.g. phone in the "บัญชีของฉัน" edit screen, which isn't self-editable — see auth routes' PATCH /auth/me comment). */
	disabled?: boolean;
}) {
	return (
		<FieldWell className={className ? BARE_WELL : "px-0! py-0!"} disabled={disabled}>
			<input
				autoComplete={type === "password" ? "current-password" : undefined}
				className={`min-w-0 flex-1 text-input text-ink outline-none placeholder:text-ink-3 ${className ?? "bg-transparent px-3 py-2.5 tablet:py-3"}`}
				disabled={disabled}
				placeholder={placeholder}
				type={type}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
		</FieldWell>
	);
}
