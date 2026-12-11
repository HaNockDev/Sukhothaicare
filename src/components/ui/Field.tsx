import type { ComponentPropsWithRef, ReactNode } from "react";

import { TriangleAlert } from "lucide-react";

import { Clay } from "@/components/ui/Clay";
import { fieldSizeStyles, type FieldSize } from "@/components/ui/fieldUtils";
import { cx } from "@/utils/cx";

export type FieldWellProps = {
	size?: FieldSize;
	error?: boolean;
	disabled?: boolean;
	slotClassName?: string;
} & ComponentPropsWithRef<"div">;

/**
 * The inset surface every field sits in. The focusable control lives inside it, so the
 * focus ring sits on the slot and wraps the whole well.
 */
export function FieldWell({
	size = "md",
	error = false,
	disabled = false,
	className,
	slotClassName,
	children,
	...rest
}: FieldWellProps) {
	return (
		<Clay
			className={cx(
				"flex items-center text-input text-ink",
				fieldSizeStyles[size],
				error && "bg-danger-tint",
				disabled && "cursor-not-allowed opacity-60",
				className
			)}
			level="well"
			radius="sm"
			slotClassName={cx(
				"w-full has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-focus",
				slotClassName
			)}
			{...rest}
		>
			{children}
		</Clay>
	);
}

type FieldFrameProps = {
	id: string;
	label?: string;
	required?: boolean;
	hint?: string;
	error?: string;
	className?: string;
	labelClassName?: string;
	children: ReactNode;
};

/** Like Field, but the label is optional. Components use it so an unlabelled input still shows its error. */
export function FieldFrame({
	id,
	label,
	required,
	hint,
	error,
	className,
	labelClassName,
	children,
}: FieldFrameProps) {
	return (
		<div className={cx("flex flex-col gap-1.5", className)}>
			{label && (
				<label
					className={cx("text-sm font-semibold text-ink", labelClassName)}
					htmlFor={id}
					id={`${id}-label`}
				>
					{label}
					{required && (
						<>
							<span aria-hidden="true" className="text-danger-ink">
								{" *"}
							</span>
							<span className="sr-only">(จำเป็น)</span>
						</>
					)}
				</label>
			)}
			{children}
			{hint && (
				<p className="text-xs text-ink-2" id={`${id}-hint`}>
					{hint}
				</p>
			)}
			{error && (
				<p className="flex items-start gap-1.5 text-sm text-danger-ink" id={`${id}-error`}>
					<TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
					<span>{error}</span>
				</p>
			)}
		</div>
	);
}

export type FieldProps = Omit<FieldFrameProps, "label"> & { label: string };

/** Label, control slot, and hint or error text linked to the control by `aria-describedby`. */
export function Field(props: FieldProps) {
	return <FieldFrame {...props} />;
}
