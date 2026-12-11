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
		<input
			autoComplete={type === "password" ? "current-password" : undefined}
			className={
				(className ??
					"box-border w-full rounded-xl border border-ink-200 px-3 py-2.5 text-[13px] text-ink-900 tablet:py-3 tablet:text-sm") +
				(disabled ? " bg-ink-50 text-ink-400" : "")
			}
			disabled={disabled}
			placeholder={placeholder}
			type={type}
			value={value}
			onChange={(e) => onChange(e.target.value)}
		/>
	);
}
