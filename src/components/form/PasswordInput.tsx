import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

import { FieldWell } from "@/components/ui/Field";

const BARE_WELL = "bg-transparent! p-0! [box-shadow:none]!";

/**
 * Password field with a show/hide ("eye") toggle — every `type="password"`
 * field in the app (Login, Register, ForgotPassword) should use this
 * instead of a bare TextInput, so people can check what they typed before
 * submitting (phone keyboards autocorrect/autocapitalize in ways that are
 * easy to not notice in a masked field). Accepts the same `className`
 * override as TextInput for one-off styling (e.g. Login's pill fields);
 * the toggle button is absolutely positioned over the input's own right
 * padding, so callers don't need to account for it.
 */
export function PasswordInput({
	value,
	onChange,
	placeholder,
	className,
}: {
	value: string;
	onChange: (v: string) => void;
	placeholder?: string;
	className?: string;
}) {
	const [visible, setVisible] = useState(false);

	return (
		<FieldWell className={className ? BARE_WELL : undefined}>
			<input
				autoComplete="current-password"
				className={`min-w-0 flex-1 text-input text-ink outline-none placeholder:text-ink-3 ${className ?? "bg-transparent px-3 py-2.5 tablet:py-3"}`}
				placeholder={placeholder}
				type={visible ? "text" : "password"}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
			<button
				aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
				className="flex min-h-[var(--tap)] min-w-[var(--tap)] items-center justify-center text-ink-2"
				type="button"
				onClick={() => setVisible((v) => !v)}
			>
				{visible ? <Eye size={19} strokeWidth={2} /> : <EyeOff size={19} strokeWidth={2} />}
			</button>
		</FieldWell>
	);
}
