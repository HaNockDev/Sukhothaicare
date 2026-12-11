import type { JSX } from "react";

import { Clay, type ClayLevel } from "@/components/ui/Clay";
import { CLAY_RADII, type ClayRadius } from "@/utils/squircle";

const COLORS: Array<{ name: string; className: string; ink?: string }> = [
	{ name: "ground", className: "bg-ground" },
	{ name: "surface", className: "bg-surface" },
	{ name: "surface-hi", className: "bg-surface-hi" },
	{ name: "well", className: "bg-well" },
	{ name: "ink", className: "bg-ink", ink: "text-surface" },
	{ name: "ink-2", className: "bg-ink-2", ink: "text-surface" },
	{ name: "ink-3", className: "bg-ink-3", ink: "text-surface" },
	{ name: "accent", className: "bg-accent", ink: "text-on-accent" },
	{ name: "accent-ink", className: "bg-accent-ink", ink: "text-surface" },
	{ name: "accent-tint", className: "bg-accent-tint", ink: "text-accent-ink" },
	{ name: "accent-strong", className: "bg-accent-strong", ink: "text-surface" },
	{ name: "danger", className: "bg-danger", ink: "text-white" },
	{ name: "danger-tint", className: "bg-danger-tint", ink: "text-danger-ink" },
	{ name: "warning", className: "bg-warning", ink: "text-ink" },
	{ name: "warning-tint", className: "bg-warning-tint", ink: "text-warning-ink" },
	{ name: "success", className: "bg-success", ink: "text-white" },
	{ name: "success-tint", className: "bg-success-tint", ink: "text-success-ink" },
	{ name: "info", className: "bg-info", ink: "text-white" },
	{ name: "info-tint", className: "bg-info-tint", ink: "text-info-ink" },
];

const LEVELS: Array<{ level: ClayLevel; use: string }> = [
	{ level: "raised-1", use: "การ์ด, ไทล์สถิติ" },
	{ level: "raised-2", use: "ปุ่ม, ชิป" },
	{ level: "floating", use: "แถบนำทาง, ชีต, ไดอะล็อก" },
	{ level: "well", use: "ช่องกรอก, ค่าที่เลือก" },
	{ level: "flat", use: "พื้นหน้า, ปุ่มโปร่ง" },
];

const TYPE: Array<{ name: string; className: string }> = [
	{ name: "display 3xl", className: "font-heading text-3xl font-bold" },
	{ name: "headline 2xl", className: "text-2xl font-semibold" },
	{ name: "title lg", className: "text-lg font-semibold" },
	{ name: "body base", className: "text-base" },
	{ name: "label sm", className: "text-sm font-semibold" },
	{ name: "caption xs", className: "text-xs font-medium text-ink-2" },
];

export function FoundationsSection(): JSX.Element {
	return (
		<section aria-labelledby="g-foundations" className="grid gap-6">
			<h2 className="text-2xl font-semibold" id="g-foundations">
				พื้นฐาน
			</h2>

			<div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9rem),1fr))] gap-3">
				{COLORS.map((c) => (
					<div
						key={c.name}
						className={`${c.className} ${c.ink ?? "text-ink"} rounded-clay-xs p-3 text-xs font-semibold`}
					>
						{c.name}
					</div>
				))}
			</div>

			<div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,11rem),1fr))] gap-5">
				{LEVELS.map(({ level, use }) => (
					<Clay key={level} className="grid gap-1 p-5" level={level}>
						<strong className="text-sm">{level}</strong>
						<span className="text-xs text-ink-2">{use}</span>
					</Clay>
				))}
			</div>

			<div className="flex flex-wrap items-end gap-4">
				{(Object.keys(CLAY_RADII) as ClayRadius[]).map((r) => (
					<Clay
						key={r}
						className="grid size-24 place-items-center text-xs text-ink-2"
						level="raised-1"
						radius={r}
					>
						{r} {CLAY_RADII[r]}px
					</Clay>
				))}
			</div>

			<div className="grid gap-2">
				{TYPE.map((t) => (
					<p key={t.name} className={t.className}>
						{t.name}: น้ำท่วมถนนสายหลัก ต้องการความช่วยเหลือ
					</p>
				))}
				<p
					aria-label="404"
					className="font-heading text-display-numeral font-bold text-numeral"
				>
					404
				</p>
			</div>
		</section>
	);
}
