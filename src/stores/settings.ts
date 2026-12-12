import type { FontSize } from "@/types/settings";

import { create } from "zustand";

/** localStorage key. It holds the bare number, for example "130", as in FloodGuard. */
export const FONT_SIZE_KEY = "fontSize";
export const DEFAULT_FONT_SIZE: FontSize = 100;

const FONT_SIZES: readonly FontSize[] = [80, 90, 100, 110, 120, 130, 140];

/** Accept only the exact strings "80" ... "140". Anything else gives 100. */
function parseFontSize(raw: string | null): FontSize {
	return FONT_SIZES.find((n) => String(n) === raw) ?? DEFAULT_FONT_SIZE;
}

function readFontSize(): FontSize {
	try {
		return parseFontSize(localStorage.getItem(FONT_SIZE_KEY));
	} catch {
		// Storage can be unavailable (Safari private mode, disabled storage).
		return DEFAULT_FONT_SIZE;
	}
}

/** Set the user's font size, as a percentage, and save it. index.css turns it into the root size. */
function applyFontSize(size: FontSize): void {
	document.documentElement.style.setProperty("--font-size-user", `${size}%`);
	try {
		localStorage.setItem(FONT_SIZE_KEY, String(size));
	} catch {
		// Not saved, but the size still applies for this session.
	}
}

interface SettingsState {
	fontSize: FontSize;
	bumpFontSize: (delta: 10 | -10) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => {
	const initial = readFontSize();

	// Hydrate: the root size is set once at startup, before the first render.
	if (typeof document !== "undefined")
		document.documentElement.style.setProperty("--font-size-user", `${initial}%`);

	return {
		fontSize: initial,
		bumpFontSize: (delta) => {
			const index = FONT_SIZES.indexOf(get().fontSize) + delta / 10;
			const next = FONT_SIZES[Math.min(FONT_SIZES.length - 1, Math.max(0, index))];

			applyFontSize(next);
			set({ fontSize: next });
		},
	};
});
