/**
 * Squircle corners for clay surfaces.
 *
 * Browsers with `corner-shape: squircle` draw the corners natively. Everywhere
 * else (Safari, Firefox, or `?sq=fallback`), each clay face is clipped with an
 * SVG path whose corners match `superellipse(2)`, the shape of native squircle,
 * and its focus ring is a squircle band drawn with a second path.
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

/** Path data for a squircle in the box at (x, y) of the given size, or "" when it has no size. */
function squircleData(
	width: number,
	height: number,
	radius: number | Corners,
	x = 0,
	y = 0
): string {
	if (width <= 0 || height <= 0) return "";

	const max = Math.min(width, height) / 2;
	const corners = typeof radius === "number" ? [radius, radius, radius, radius] : radius;
	const [tl, tr, br, bl] = corners.map((c) => Math.min(Math.max(c, 0), max));
	const l = x;
	const t = y;
	const r = x + width;
	const b = y + height;
	const parts = [`M ${l + tl} ${t}`, `H ${r - tr}`];

	if (tr) parts.push(`C ${r - handle(tr)} ${t} ${r} ${t + handle(tr)} ${r} ${t + tr}`);
	parts.push(`V ${b - br}`);
	if (br) parts.push(`C ${r} ${b - handle(br)} ${r - handle(br)} ${b} ${r - br} ${b}`);
	parts.push(`H ${l + bl}`);
	if (bl) parts.push(`C ${l + handle(bl)} ${b} ${l} ${b - handle(bl)} ${l} ${b - bl}`);
	parts.push(`V ${t + tl}`);
	if (tl) parts.push(`C ${l} ${t + handle(tl)} ${l + handle(tl)} ${t} ${l + tl} ${t}`);

	return `${parts.join(" ").replace(/-?\d+(\.\d+)?/g, (n) => String(round(Number(n))))} Z`;
}

/** Returns a CSS `path("…")` for a box of the given size, or "" when it has no size. */
export function squirclePath(width: number, height: number, radius: number | Corners): string {
	const d = squircleData(width, height, radius);

	return d ? `path("${d}")` : "";
}

/** Focus ring width and its gap from the face, in px. clay.css insets the ring box by their sum. */
const RING = 2;
const GAP = 2;

/**
 * The focus ring of a squircle face: a 2px band 2px outside it, as an even-odd
 * CSS `path()` for a box that overhangs the face by 4px on every side. Square
 * corners stay square. Returns "" when the face has no size.
 */
export function squircleRingPath(width: number, height: number, radius: number | Corners): string {
	if (width <= 0 || height <= 0) return "";

	const out = GAP + RING;
	const grow = (by: number): number | Corners =>
		typeof radius === "number" ? radius + by : (radius.map((r) => (r ? r + by : 0)) as Corners);
	const outer = squircleData(width + 2 * out, height + 2 * out, grow(out));
	const inner = squircleData(width + 2 * GAP, height + 2 * GAP, grow(GAP), RING, RING);

	return `path(evenodd, "${outer} ${inner}")`;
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
	// The slot draws the focus ring with this path (clay.css, .sq-ring).
	el.parentElement?.classList.add("sq-ring");
	el.parentElement?.style.setProperty("--sq-ring", squircleRingPath(width, height, radius));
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
		el.parentElement?.classList.remove("sq-ring");
		el.parentElement?.style.removeProperty("--sq-ring");
	};
}
