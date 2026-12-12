/// <reference types="node" />
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { CLAY_RADII, initSquircleMode, squirclePath, squircleRingPath } from "@/utils/squircle";

const tokensCss = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
const countCurves = (p: string) => p.match(/C /g)?.length ?? 0;

describe("squirclePath", () => {
	it("returns an empty string for an element with no size", () => {
		expect(squirclePath(0, 0, 12)).toBe("");
	});

	it("clamps every corner to half of the shorter side", () => {
		expect(squirclePath(100, 40, 36)).toMatch(/^path\("M 20 0 /);
	});

	it("draws one cubic per rounded corner", () => {
		const p = squirclePath(100, 100, 12);

		expect(p.startsWith('path("M')).toBe(true);
		expect(p.endsWith('Z")')).toBe(true);
		expect(countCurves(p)).toBe(4);
	});

	it("draws square corners without a curve (sheet with top corners only)", () => {
		expect(countCurves(squirclePath(100, 100, [24, 24, 0, 0]))).toBe(2);
	});
});

describe("squircleRingPath", () => {
	it("returns an empty string for an element with no size", () => {
		expect(squircleRingPath(0, 40, 12)).toBe("");
	});

	it("draws the outer edge 4px out and the inner edge 2px out, even-odd", () => {
		const p = squircleRingPath(100, 40, 12);

		expect(p.startsWith('path(evenodd, "M 16 0 ')).toBe(true);
		expect(p).toContain("Z M 16 2 ");
		expect(countCurves(p)).toBe(8);
	});

	it("keeps square corners square", () => {
		expect(countCurves(squircleRingPath(100, 100, [36, 36, 0, 0]))).toBe(4);
	});
});

describe("CLAY_RADII", () => {
	it("matches the --radius-clay-* tokens", () => {
		const fromCss = Object.fromEntries(
			[...tokensCss.matchAll(/--radius-clay-(\w+):\s*(\d+)px/g)].map(([, k, v]) => [
				k,
				Number(v),
			])
		);

		expect(fromCss).toEqual(CLAY_RADII);
	});
});

describe("initSquircleMode", () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("forces the fallback with ?sq=fallback and marks <html>", () => {
		const add = vi.fn();

		vi.stubGlobal("document", { documentElement: { classList: { add, remove: vi.fn() } } });
		vi.stubGlobal("CSS", { supports: () => true });

		expect(initSquircleMode("?sq=fallback")).toBe("fallback");
		expect(add).toHaveBeenCalledWith("sq-fallback");
	});

	it("uses native corners when the browser supports corner-shape", () => {
		vi.stubGlobal("document", {
			documentElement: { classList: { add: vi.fn(), remove: vi.fn() } },
		});
		vi.stubGlobal("CSS", { supports: () => true });

		expect(initSquircleMode("")).toBe("native");
	});

	it("falls back when the browser lacks corner-shape", () => {
		vi.stubGlobal("document", {
			documentElement: { classList: { add: vi.fn(), remove: vi.fn() } },
		});
		vi.stubGlobal("CSS", { supports: () => false });

		expect(initSquircleMode("")).toBe("fallback");
	});
});
