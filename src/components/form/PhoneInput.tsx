import { FieldWell } from "@/components/ui/Field";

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
	/** Styles the <input> itself for a one-off screen (e.g. the pill-style Login form) without touching every other PhoneInput in the app. The input then has no well, so it keeps the global focus ring, which follows its own shape. */
	className?: string;
}) {
	const digits = value.replace(/\D/g, "").slice(0, 10);
	const display =
		digits.length > 6
			? `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
			: digits.length > 3
				? `${digits.slice(0, 3)}-${digits.slice(3)}`
				: digits;

	const input = (
		<input
			autoComplete="tel"
			className={`min-w-0 flex-1 text-input text-ink placeholder:text-ink-3 ${className ?? "bg-transparent px-3 py-2.5 outline-none tablet:py-3"}`}
			inputMode="numeric"
			placeholder={placeholder}
			type="tel"
			value={display}
			onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
		/>
	);

	return className ? (
		<div className="flex">{input}</div>
	) : (
		<FieldWell className="px-0! py-0!">{input}</FieldWell>
	);
}
