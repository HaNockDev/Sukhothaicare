import { FieldWell } from "@/components/ui/Field";

const BARE_WELL = "bg-transparent! p-0! [box-shadow:none]!";

/**
 * Thai phone number input: strips everything but digits as the user types,
 * caps at 10 digits (or 9 for a 02-xxx-xxxx landline — we don't try to tell
 * those apart), and displays the live "0xx-xxx-xxxx" grouping while storing
 * the raw digits only. Replaces a plain TextInput for every phone field per
 * the "กรอกเฉพาะตัวเลขตาม Format เบอร์โทร" feedback.
 */
export function PhoneInput({
	value,
	onChange,
	placeholder = "08x-xxx-xxxx",
	className,
}: {
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	/** Replaces the default fill/padding of the <input> itself (the well drops its own) for a one-off screen (e.g. the pill-style Login form) without touching every other PhoneInput in the app. */
	className?: string;
}) {
	const digits = value.replace(/\D/g, "").slice(0, 10);
	const display =
		digits.length > 6
			? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
			: digits.length > 3
				? `${digits.slice(0, 3)}-${digits.slice(3)}`
				: digits;

	return (
		<FieldWell className={className ? BARE_WELL : "px-0! py-0!"}>
			<input
				autoComplete="tel"
				className={`min-w-0 flex-1 text-input text-ink outline-none placeholder:text-ink-3 ${className ?? "bg-transparent px-3 py-2.5 tablet:py-3"}`}
				inputMode="numeric"
				placeholder={placeholder}
				type="tel"
				value={display}
				onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
			/>
		</FieldWell>
	);
}
