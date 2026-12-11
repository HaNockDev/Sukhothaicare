import type { InputHTMLAttributes, ReactNode } from "react";

import { useId } from "react";

import { FieldFrame, FieldWell } from "@/components/ui/Field";
import { describedBy, type FieldSize } from "@/components/ui/fieldUtils";
import { cx } from "@/utils/cx";

/**
 * InputFieldProps extends the standard InputHTMLAttributes
 */
export interface InputFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
	size?: FieldSize;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
	className?: string;
	inputClassName?: string;
	labelClassName?: string;
	isRequired?: boolean;
	label?: string;
	hint?: string;
	error?: string;
}

export function InputField({
	className,
	inputClassName,
	labelClassName,
	disabled,
	leftIcon,
	rightIcon,
	id,
	isRequired = false,
	label,
	hint,
	error,
	size = "md",
	...rest
}: InputFieldProps) {
	const autoId = useId();
	const fieldId = id ?? autoId;

	return (
		<FieldFrame
			className={className}
			error={error}
			hint={hint}
			id={fieldId}
			label={label}
			labelClassName={labelClassName}
			required={isRequired}
		>
			<FieldWell disabled={disabled} error={!!error} size={size}>
				{leftIcon && (
					<span aria-hidden="true" className="shrink-0 text-ink-3 [&>svg]:size-5">
						{leftIcon}
					</span>
				)}
				<input
					{...rest}
					aria-describedby={describedBy(fieldId, hint, error)}
					aria-invalid={error ? true : undefined}
					className={cx(
						"min-w-0 flex-1 [appearance:textfield] bg-transparent text-input text-ink outline-none placeholder:text-ink-3 disabled:cursor-not-allowed [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
						inputClassName
					)}
					disabled={disabled}
					id={fieldId}
					required={isRequired}
				/>
				{rightIcon && (
					<span className="shrink-0 text-ink-3 [&>svg]:size-5">{rightIcon}</span>
				)}
			</FieldWell>
		</FieldFrame>
	);
}
