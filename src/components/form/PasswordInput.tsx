import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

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
	const base =
		className ??
		"w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px] text-ink-900 tablet:text-sm tablet:py-3";

	return (
		<div className="relative">
			<input
				autoComplete="current-password"
				className={`${base} pr-11`}
				placeholder={placeholder}
				type={visible ? "text" : "password"}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
			<button
				aria-label={visible ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
				className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400"
				type="button"
				onClick={() => setVisible((v) => !v)}
			>
				{visible ? <Eye size={19} strokeWidth={2} /> : <EyeOff size={19} strokeWidth={2} />}
			</button>
		</div>
	);
}
