import type { TextareaHTMLAttributes } from "react";

import { useId } from "react";

import { FieldFrame, FieldWell } from "@/components/ui/Field";
import { describedBy, type FieldSize } from "@/components/ui/fieldUtils";
import { cx } from "@/utils/cx";

/**
 * TextareaProps extends the standard TextareaHTMLAttributes
 */
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	size?: FieldSize;
	className?: string;
	labelClassName?: string;
	textareaClassName?: string;
	isRequired?: boolean;
	label?: string;
	hint?: string;
	error?: string;
}

export function Textarea({
	rows = 3,
	className,
	labelClassName,
	textareaClassName,
	size = "md",
	isRequired = false,
	label,
	hint,
	error,
	id,
	disabled,
	...rest
}: TextareaProps) {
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
			<FieldWell className="items-start" disabled={disabled} error={!!error} size={size}>
				<textarea
					{...rest}
					aria-describedby={describedBy(fieldId, hint, error)}
					aria-invalid={error ? true : undefined}
					className={cx(
						"min-w-0 flex-1 resize-y bg-transparent text-input text-ink outline-none placeholder:text-ink-3 disabled:cursor-not-allowed",
						textareaClassName
					)}
					disabled={disabled}
					id={fieldId}
					required={isRequired}
					rows={rows}
				/>
			</FieldWell>
		</FieldFrame>
	);
}
