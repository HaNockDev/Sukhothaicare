import type { ButtonHTMLAttributes, ReactNode } from "react";

import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { cx } from "@/utils/cx";

export type IconButtonProps = {
	label: string;
	icon: ReactNode;
	variant?: Extract<ButtonVariant, "secondary" | "ghost" | "primary" | "danger">;
	size?: Extract<ButtonSize, "md" | "lg">;
	/** Classes for the slot: put width, flex and position here. */
	slotClassName?: string;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function IconButton({ label, icon, size = "md", className, ...props }: IconButtonProps) {
	return (
		<Button
			className={cx("min-h-[var(--tap)] min-w-[var(--tap)]", className)}
			size={size}
			{...props}
			aria-label={label}
		>
			<span aria-hidden="true">{icon}</span>
		</Button>
	);
}
