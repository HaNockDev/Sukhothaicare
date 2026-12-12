import type { FontSize } from "@/types/settings";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const root = {
	fontSizeUser: "",
	style: {
		setProperty: (name: string, value: string) => {
			if (name === "--font-size-user") root.fontSizeUser = value;
		},
	},
};

async function loadFresh() {
	vi.resetModules();

	return import("@/stores/settings");
}

beforeEach(() => {
	root.fontSizeUser = "";
	vi.stubGlobal("document", { documentElement: root });
});

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

describe("settings store", () => {
	it("defaults to 100 and sets 100% on <html>", async () => {
		const { useSettingsStore } = await loadFresh();

		expect(useSettingsStore.getState().fontSize).toBe(100);
		expect(root.fontSizeUser).toBe("100%");
	});

	it("bumpFontSize(10) from 140 stays at 140", async () => {
		localStorage.setItem("fontSize", "140");
		const { useSettingsStore } = await loadFresh();

		useSettingsStore.getState().bumpFontSize(10);

		expect(useSettingsStore.getState().fontSize).toBe(140);
		expect(localStorage.getItem("fontSize")).toBe("140");
	});

	it("bumpFontSize(-10) from 80 stays at 80", async () => {
		localStorage.setItem("fontSize", "80");
		const { useSettingsStore } = await loadFresh();

		useSettingsStore.getState().bumpFontSize(-10);

		expect(useSettingsStore.getState().fontSize).toBe(80);
	});

	it("hydrates a saved 130 and sets 130% on <html>", async () => {
		localStorage.setItem("fontSize", "130");
		const { useSettingsStore } = await loadFresh();

		expect(useSettingsStore.getState().fontSize).toBe(130);
		expect(root.fontSizeUser).toBe("130%");
	});

	it("steps by 10, updates <html> and stores the raw number string", async () => {
		const { useSettingsStore } = await loadFresh();

		useSettingsStore.getState().bumpFontSize(10);
		expect(useSettingsStore.getState().fontSize).toBe(110);
		expect(root.fontSizeUser).toBe("110%");
		expect(localStorage.getItem("fontSize")).toBe("110");

		useSettingsStore.getState().bumpFontSize(-10);
		useSettingsStore.getState().bumpFontSize(-10);
		expect(useSettingsStore.getState().fontSize).toBe(90);
		expect(localStorage.getItem("fontSize")).toBe("90");
	});

	it.each(["1e2", " 100", "100 ", "85", "0x64", "100.0", "150", "70", "", "abc", "NaN", "null"])(
		"falls back to 100 for stored %j",
		async (stored) => {
			localStorage.setItem("fontSize", stored);
			const { useSettingsStore } = await loadFresh();

			expect(useSettingsStore.getState().fontSize).toBe(100);
			expect(root.fontSizeUser).toBe("100%");
		}
	);

	it.each(["80", "90", "100", "110", "120", "130", "140"])("accepts %s", async (stored) => {
		localStorage.setItem("fontSize", stored);
		const { useSettingsStore } = await loadFresh();

		expect(useSettingsStore.getState().fontSize).toBe(Number(stored) as FontSize);
	});

	it("does not throw when localStorage is unavailable", async () => {
		const broken = {
			getItem: () => {
				throw new Error("denied");
			},
			setItem: () => {
				throw new Error("denied");
			},
		};

		vi.stubGlobal("localStorage", broken);
		const { useSettingsStore } = await loadFresh();

		expect(useSettingsStore.getState().fontSize).toBe(100);
		expect(() => useSettingsStore.getState().bumpFontSize(10)).not.toThrow();
		expect(useSettingsStore.getState().fontSize).toBe(110);
		expect(root.fontSizeUser).toBe("110%");
	});
});
