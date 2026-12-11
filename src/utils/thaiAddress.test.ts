import { describe, it, expect, vi } from "vitest";

describe("loadThaiAddress", () => {
	it("retries after a failed load instead of caching the rejection", async () => {
		vi.resetModules();
		let calls = 0;

		vi.doMock("@/data/thaiAddress.json", () => {
			calls++;
			if (calls === 1) throw new Error("chunk failed");

			return { default: [{ code: "p1", name: "x", districts: [] }] };
		});
		const { loadThaiAddress, isThaiAddressLoaded, listProvinces } =
			await import("@/utils/thaiAddress");

		await expect(loadThaiAddress()).rejects.toThrow();
		expect(isThaiAddressLoaded()).toBe(false);
		await expect(loadThaiAddress()).resolves.toHaveLength(1);
		expect(listProvinces()).toHaveLength(1);
		expect(isThaiAddressLoaded()).toBe(true);
	});
});
