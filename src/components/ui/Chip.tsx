import type { ReactNode } from "react";

import { Check } from "lucide-react";

import { Clay } from "@/components/ui/Clay";
import { cx } from "@/utils/cx";

export interface ChipProps {
	selected: boolean;
	onSelectedChange: (next: boolean) => void;
	icon?: ReactNode;
	children: ReactNode;
	disabled?: boolean;
}

export function Chip({ selected, onSelectedChange, icon, children, disabled }: ChipProps) {
	return (
		<Clay
			aria-pressed={selected}
			as="button"
			className={cx(
				"inline-flex min-h-[var(--tap)] items-center gap-2 rounded-clay-xs px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60",
				selected ? "text-accent-ink" : "text-ink"
			)}
			disabled={disabled}
			level={selected ? "well" : "raised-2"}
			pressable={!selected}
			radius="xs"
			type="button"
			onClick={() => onSelectedChange(!selected)}
		>
			{icon}
			{children}
			{selected && <Check aria-hidden="true" size={16} />}
		</Clay>
	);
}
