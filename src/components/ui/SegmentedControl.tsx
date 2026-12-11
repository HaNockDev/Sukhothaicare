import type { KeyboardEvent, ReactNode } from "react";

import { useRef } from "react";

import { cx } from "@/utils/cx";
import { Clay } from "@/components/ui/Clay";

export interface SegmentedControlOption<T extends string> {
	value: T;
	label: string;
	icon?: ReactNode;
	disabled?: boolean;
	/** Classes for the label text span (e.g. to fold it to icon-only). */
	labelClassName?: string;
}

export interface SegmentedControlProps<T extends string> {
	label: string;
	options: Array<SegmentedControlOption<T>>;
	value: T;
	onChange: (value: T) => void;
	size?: "sm" | "md";
	/** Let options wrap onto more lines. Default true. */
	wrap?: boolean;
}

export function SegmentedControl<T extends string>({
	label,
	options,
	value,
	onChange,
	size = "md",
	wrap = true,
}: SegmentedControlProps<T>) {
	const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
	const enabled = options.flatMap((option, index) => (option.disabled ? [] : [index]));
	const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
	const tabStop = selectedIndex >= 0 ? selectedIndex : (enabled[0] ?? -1);
	const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		if (enabled.length === 0) return;
		const pos = enabled.indexOf(index);
		let next: number | undefined;

		if (event.key === "ArrowRight" || event.key === "ArrowDown") {
			next = enabled[(pos + 1) % enabled.length];
		} else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
			next = enabled[(pos - 1 + enabled.length) % enabled.length];
		} else if (event.key === "Home") {
			next = enabled[0];
		} else if (event.key === "End") {
			next = enabled[enabled.length - 1];
		}
		if (next === undefined) return;
		event.preventDefault();
		onChange(options[next]!.value);
		optionRefs.current[next]?.focus();
	};

	return (
		<Clay
			aria-label={label}
			className={cx("flex gap-1 p-1", wrap && "max-w-[140%] flex-wrap")}
			level="well"
			radius="sm"
			role="radiogroup"
		>
			{options.map((option, index) => {
				const selected = option.value === value;

				return (
					<button
						key={option.value}
						ref={(element) => {
							optionRefs.current[index] = element;
						}}
						aria-checked={selected}
						aria-disabled={option.disabled ? "true" : undefined}
						className={cx(
							"inline-flex min-h-[var(--tap)] items-center justify-center gap-2 rounded-clay-xs px-3 font-medium transition-shadow",
							size === "sm" ? "text-sm" : "text-base",
							selected
								? "bg-surface-hi text-accent-ink shadow-[var(--sh-r2),var(--in-r2)]"
								: "text-ink-2",
							option.disabled && "opacity-50"
						)}
						disabled={option.disabled}
						role="radio"
						tabIndex={index === tabStop ? 0 : -1}
						type="button"
						onClick={() => !option.disabled && onChange(option.value)}
						onKeyDown={(event) => move(event, index)}
					>
						{option.icon}
						<span className={option.labelClassName}>{option.label}</span>
					</button>
				);
			})}
		</Clay>
	);
}
