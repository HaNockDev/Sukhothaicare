/**
 * Squircle corners for clay surfaces.
 *
 * Browsers with `corner-shape: squircle` draw the corners natively. Everywhere
 * else (Safari, Firefox, or `?sq=fallback`), each clay face is clipped with an
 * SVG path whose corners match `superellipse(2)`, the shape of native squircle.
 * Shared byte for byte with sukhothaicare.
 */

/** Corner radii in px, clockwise from the top left. */
export type Corners = [tl: number, tr: number, br: number, bl: number];

/** Must equal the --radius-clay-* tokens in tokens.css (a unit test checks it). */
export const CLAY_RADII = { xs: 12, sm: 18, md: 24, lg: 36, xl: 48 } as const;

export type ClayRadius = keyof typeof CLAY_RADII;

export type SquircleMode = "native" | "fallback";

let mode: SquircleMode | null = null;

/** One cubic per corner fits superellipse(2): control points sit 0.091 r from the corner. */
const handle = (r: number) => 0.091 * r;

const round = (n: number) => Math.round(n * 100) / 100;

/** Returns a CSS `path("…")` for a box of the given size, or "" when it has no size. */
export function squirclePath(width: number, height: number, radius: number | Corners): string {
	if (width <= 0 || height <= 0) return "";

	const max = Math.min(width, height) / 2;
	const corners = typeof radius === "number" ? [radius, radius, radius, radius] : radius;
	const [tl, tr, br, bl] = corners.map((r) => Math.min(Math.max(r, 0), max));
	const w = width;
	const h = height;
	const parts = [`M ${tl} 0`, `H ${w - tr}`];

	if (tr) parts.push(`C ${w - handle(tr)} 0 ${w} ${handle(tr)} ${w} ${tr}`);
	parts.push(`V ${h - br}`);
	if (br) parts.push(`C ${w} ${h - handle(br)} ${w - handle(br)} ${h} ${w - br} ${h}`);
	parts.push(`H ${bl}`);
	if (bl) parts.push(`C ${handle(bl)} ${h} 0 ${h - handle(bl)} 0 ${h - bl}`);
	parts.push(`V ${tl}`);
	if (tl) parts.push(`C 0 ${handle(tl)} ${handle(tl)} 0 ${tl} 0`);

	const d = parts.join(" ").replace(/-?\d+(\.\d+)?/g, (n) => String(round(Number(n))));

	return `path("${d} Z")`;
}

export function supportsNativeSquircle(): boolean {
	return typeof CSS !== "undefined" && CSS.supports("corner-shape", "squircle");
}

/** Picks native or fallback corners once at startup and marks `<html>`. `?sq=fallback` forces the fallback. */
export function initSquircleMode(search: string): SquircleMode {
	const forced = new URLSearchParams(search).get("sq") === "fallback";

	const chosen: SquircleMode = !forced && supportsNativeSquircle() ? "native" : "fallback";

	mode = chosen;

	if (typeof document !== "undefined") {
		const classes = document.documentElement.classList;

		classes.remove("sq-native", "sq-fallback");
		classes.add(chosen === "native" ? "sq-native" : "sq-fallback");
	}

	return chosen;
}

/** The mode chosen by initSquircleMode, or a direct check when it has not run yet. */
export function getSquircleMode(): SquircleMode {
	return mode ?? (supportsNativeSquircle() ? "native" : "fallback");
}

const radii = new WeakMap<Element, number | Corners>();
let observer: ResizeObserver | null = null;

function clip(el: HTMLElement, width: number, height: number) {
	const radius = radii.get(el);

	if (radius === undefined || width <= 0 || height <= 0) return;
	el.style.clipPath = squirclePath(width, height, radius);
}

/**
 * Keeps an element clipped to its squircle while its size changes (content,
 * font size, breakpoints). Returns a disposer. A no-op in native mode.
 */
export function observeSquircle(el: HTMLElement, radius: number | Corners): () => void {
	if (getSquircleMode() === "native" || typeof ResizeObserver === "undefined") return () => {};

	observer ??= new ResizeObserver((entries) => {
		for (const entry of entries) {
			const box = entry.borderBoxSize?.[0];
			const target = entry.target as HTMLElement;

			if (box) clip(target, box.inlineSize, box.blockSize);
			else clip(target, target.offsetWidth, target.offsetHeight);
		}
	});
	radii.set(el, radius);
	clip(el, el.offsetWidth, el.offsetHeight);
	observer.observe(el, { box: "border-box" });

	return () => {
		observer?.unobserve(el);
		radii.delete(el);
		el.style.clipPath = "";
	};
}
