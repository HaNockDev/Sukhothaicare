import { Minus, Plus } from "lucide-react";

import { IconButton } from "@/components/ui/IconButton";
import { cx } from "@/utils/cx";

export interface FontSizeControlProps {
	value: number;
	onChange: (next: number) => void;
	min?: number;
	max?: number;
	step?: number;
	className?: string;
}

export function FontSizeControl({
	value,
	onChange,
	min = 80,
	max = 140,
	step = 10,
	className,
}: FontSizeControlProps) {
	return (
		<div className={cx("inline-flex items-center gap-1", className)}>
			<IconButton
				disabled={value <= min}
				icon={<Minus size={20} />}
				label="ขนาดตัวอักษรเล็ก"
				variant="ghost"
				onClick={() => onChange(Math.max(min, value - step))}
			/>
			<span
				aria-live="polite"
				className="min-w-16 text-center text-sm font-semibold text-ink tabular-nums"
			>
				{value}%
			</span>
			<IconButton
				disabled={value >= max}
				icon={<Plus size={20} />}
				label="ขนาดตัวอักษรใหญ่"
				variant="ghost"
				onClick={() => onChange(Math.min(max, value + step))}
			/>
		</div>
	);
}
