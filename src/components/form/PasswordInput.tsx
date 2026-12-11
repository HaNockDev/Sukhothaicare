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
				{visible ? (
					<svg
						fill="none"
						height="19"
						stroke="currentColor"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						viewBox="0 0 24 24"
						width="19"
					>
						<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
						<circle cx="12" cy="12" r="3" />
					</svg>
				) : (
					<svg
						fill="none"
						height="19"
						stroke="currentColor"
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth="2"
						viewBox="0 0 24 24"
						width="19"
					>
						<path d="M3 3l18 18" />
						<path d="M10.6 5.2A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a13.8 13.8 0 0 1-3.2 4.1M6.6 6.6C4 8.3 2 12 2 12s3.5 7 10 7a9.9 9.9 0 0 0 4.1-.9" />
						<path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
					</svg>
				)}
			</button>
		</div>
	);
}
