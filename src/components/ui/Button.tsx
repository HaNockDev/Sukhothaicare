import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";

import { Loader2 } from "lucide-react";

import { cx } from "@/utils/cx";
import { Clay } from "@/components/ui/Clay";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost" | "plain";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
	ref?: Ref<HTMLButtonElement>;
	size?: ButtonSize;
	variant?: ButtonVariant;
	isLoading?: boolean;
	/** Classes for the slot: put width, flex and position here. */
	slotClassName?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
	primary: "bg-accent text-on-accent",
	secondary: "bg-surface-hi text-ink",
	danger: "bg-danger text-white",
	ghost: "bg-transparent text-accent-ink shadow-none",
	plain: "bg-transparent shadow-none",
};

const sizeStyles: Record<ButtonSize, string> = {
	sm: "min-h-9 gap-2 rounded-clay-xs px-3 py-1.5 text-sm",
	md: "min-h-[var(--tap)] gap-2 rounded-clay-sm px-4 py-2 text-base",
	lg: "min-h-[3.25rem] gap-2 rounded-clay-md px-5 py-3 text-lg",
};

const iconSizes: Record<ButtonSize, number> = { sm: 16, md: 20, lg: 24 };

export function Button({
	className,
	slotClassName,
	leftIcon,
	rightIcon,
	ref,
	size = "md",
	variant = "primary",
	type = "button",
	isLoading = false,
	disabled,
	children,
	...rest
}: ButtonProps) {
	const icon = isLoading ? <Loader2 className="animate-spin" size={iconSizes[size]} /> : leftIcon;

	return (
		<Clay
			ref={ref}
			aria-busy={isLoading || undefined}
			as="button"
			className={cx(
				"relative inline-flex items-center justify-center font-semibold text-nowrap transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60",
				variantStyles[variant],
				sizeStyles[size],
				className
			)}
			disabled={disabled || isLoading}
			level={variant === "ghost" || variant === "plain" ? "flat" : "raised-2"}
			pressable={variant !== "ghost" && variant !== "plain"}
			radius={size === "sm" ? "xs" : size === "lg" ? "md" : "sm"}
			slotClassName={slotClassName}
			type={type}
			{...rest}
		>
			<span
				className={cx(
					"inline-flex items-center justify-center gap-2",
					isLoading && "invisible"
				)}
			>
				{!isLoading && icon}
				{children}
				{rightIcon}
			</span>
			{isLoading && (
				<span className="absolute inset-0 flex items-center justify-center">{icon}</span>
			)}
		</Clay>
	);
}
