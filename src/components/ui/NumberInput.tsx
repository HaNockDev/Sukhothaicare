import type { ChangeEvent, FocusEvent } from "react";
import type { InputFieldProps } from "@/components/ui/InputField";

import { useCallback, useId, useState } from "react";
import { Minus, Plus } from "lucide-react";

import { FieldFrame, FieldWell } from "@/components/ui/Field";
import { describedBy } from "@/components/ui/fieldUtils";
import { IconButton } from "@/components/ui/IconButton";
import { cx } from "@/utils/cx";

/** A stepper: minus and plus buttons either side of a centred well. */
export function NumberInput({
	className,
	defaultValue,
	disabled,
	error,
	hint,
	id,
	inputClassName,
	isRequired = false,
	label,
	labelClassName,
	min,
	max,
	size = "md",
	step = 1,
	value,
	onChange,
	onBlur,
	// Icons and `type` do not apply to a stepper.
	leftIcon: _leftIcon,
	rightIcon: _rightIcon,
	type: _type,
	...rest
}: InputFieldProps) {
	const autoId = useId();
	const fieldId = id ?? autoId;
	const isControlled = value !== undefined;
	const stepBy = Number(step) || 1;
	// Uncontrolled input keeps the typed text, so clearing the field does not snap to 0.
	const [text, setText] = useState<string>(
		defaultValue !== undefined ? String(defaultValue) : "0"
	);

	const shown = isControlled ? String(value) : text;
	const parsed = shown.trim() === "" ? NaN : Number(shown);
	const numericValue = Number.isNaN(parsed) ? undefined : parsed;

	const clamp = useCallback(
		(val: number): number => {
			let result = val;

			if (min !== undefined) result = Math.max(Number(min), result);
			if (max !== undefined) result = Math.min(Number(max), result);

			return result;
		},
		[min, max]
	);

	function fireChange(newVal: number) {
		const clamped = clamp(newVal);

		if (!isControlled) {
			setText(String(clamped));
		}

		if (onChange) {
			const syntheticEvent = {
				target: { value: String(clamped) },
			} as ChangeEvent<HTMLInputElement>;

			onChange(syntheticEvent);
		}
	}

	function handleBlur(e: FocusEvent<HTMLInputElement>) {
		if (numericValue === undefined) {
			if (!isControlled) fireChange(0);
		} else if (clamp(numericValue) !== numericValue) {
			fireChange(numericValue);
		}
		onBlur?.(e);
	}

	const isDecrementDisabled =
		disabled ||
		(min !== undefined && numericValue !== undefined && numericValue <= Number(min));
	const isIncrementDisabled =
		disabled ||
		(max !== undefined && numericValue !== undefined && numericValue >= Number(max));

	const buttonSize = size === "lg" ? "lg" : "md";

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
			<div className="flex items-center gap-2">
				<IconButton
					disabled={!!isDecrementDisabled}
					icon={<Minus className="size-5" strokeWidth={2.5} />}
					label="ลด"
					size={buttonSize}
					type="button"
					onClick={() => fireChange((numericValue ?? 0) - stepBy)}
				/>
				<FieldWell
					className="justify-center"
					disabled={disabled}
					error={!!error}
					size={size}
					slotClassName="flex-1"
				>
					<input
						{...rest}
						aria-describedby={describedBy(fieldId, hint, error)}
						aria-invalid={error ? true : undefined}
						className={cx(
							"min-w-0 flex-1 [appearance:textfield] bg-transparent text-center text-input font-semibold text-ink outline-none placeholder:text-ink-3 disabled:cursor-not-allowed [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
							inputClassName
						)}
						disabled={disabled}
						id={fieldId}
						inputMode="numeric"
						max={max}
						min={min}
						required={isRequired}
						step={step}
						type="number"
						value={shown}
						onBlur={handleBlur}
						onChange={(e) => {
							if (!isControlled) setText(e.target.value);
							onChange?.(e);
						}}
					/>
				</FieldWell>
				<IconButton
					disabled={!!isIncrementDisabled}
					icon={<Plus className="size-5" strokeWidth={2.5} />}
					label="เพิ่ม"
					size={buttonSize}
					type="button"
					onClick={() => fireChange((numericValue ?? 0) + stepBy)}
				/>
			</div>
		</FieldFrame>
	);
}
