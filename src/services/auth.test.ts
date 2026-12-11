import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const TOKENS_KEY = "sukhothaicare:tokens";

async function loadAuth() {
	vi.resetModules();
	vi.stubEnv("VITE_API_BASE_URL", "http://api.test");

	return import("@/services/auth");
}

function tokenPair(n: number) {
	return { accessToken: `access-${n}`, refreshToken: `refresh-${n}` };
}

beforeEach(() => {
	localStorage.setItem(
		TOKENS_KEY,
		JSON.stringify({ accessToken: "old", refreshToken: "old-refresh" })
	);
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.unstubAllGlobals();
});

describe("refreshAccessToken single flight", () => {
	it("shares one request between concurrent callers", async () => {
		const fetchMock = vi.fn(
			() =>
				new Promise<Response>((resolve) =>
					setTimeout(
						() => resolve(new Response(JSON.stringify(tokenPair(1)), { status: 200 })),
						10
					)
				)
		);

		vi.stubGlobal("fetch", fetchMock);
		const { refreshAccessToken } = await loadAuth();

		const results = await Promise.all([
			refreshAccessToken(),
			refreshAccessToken(),
			refreshAccessToken(),
		]);

		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(results).toEqual(["access-1", "access-1", "access-1"]);
	});

	it("starts a new refresh once the previous one has settled", async () => {
		let n = 0;
		const fetchMock = vi.fn(
			async () => new Response(JSON.stringify(tokenPair(++n)), { status: 200 })
		);

		vi.stubGlobal("fetch", fetchMock);
		const { refreshAccessToken } = await loadAuth();

		expect(await refreshAccessToken()).toBe("access-1");
		expect(await refreshAccessToken()).toBe("access-2");
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});

	it("resolves null for every concurrent caller on a failed refresh and clears inflight", async () => {
		const fetchMock = vi.fn(
			() =>
				new Promise<Response>((resolve) =>
					setTimeout(
						() =>
							resolve(
								new Response(
									JSON.stringify({ error: { code: "X", message: "no" } }),
									{ status: 401 }
								)
							),
						10
					)
				)
		);

		vi.stubGlobal("fetch", fetchMock);
		const { refreshAccessToken } = await loadAuth();

		const results = await Promise.all([refreshAccessToken(), refreshAccessToken()]);

		expect(results).toEqual([null, null]);
		expect(fetchMock).toHaveBeenCalledTimes(1);
		expect(localStorage.getItem(TOKENS_KEY)).toBeNull();

		// inflight was cleared: with fresh tokens a new call hits the network again.
		localStorage.setItem(TOKENS_KEY, JSON.stringify({ accessToken: "a", refreshToken: "b" }));
		await refreshAccessToken();
		expect(fetchMock).toHaveBeenCalledTimes(2);
	});
});

describe("refreshAccessToken keeps the session on transient failures", () => {
	it("keeps the tokens on a network error", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => Promise.reject(new TypeError("Failed to fetch")))
		);
		const { refreshAccessToken } = await loadAuth();

		expect(await refreshAccessToken()).toBeNull();
		expect(JSON.parse(localStorage.getItem(TOKENS_KEY)!).refreshToken).toBe("old-refresh");
	});

	it("keeps the tokens on a 503", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(async () => new Response("unavailable", { status: 503 }))
		);
		const { refreshAccessToken } = await loadAuth();

		expect(await refreshAccessToken()).toBeNull();
		expect(JSON.parse(localStorage.getItem(TOKENS_KEY)!).refreshToken).toBe("old-refresh");
	});

	it("clears the tokens when the server rejects the refresh token with 401", async () => {
		vi.stubGlobal(
			"fetch",
			vi.fn(
				async () =>
					new Response(
						JSON.stringify({ error: { code: "INVALID_REFRESH", message: "no" } }),
						{ status: 401 }
					)
			)
		);
		const { refreshAccessToken } = await loadAuth();

		expect(await refreshAccessToken()).toBeNull();
		expect(localStorage.getItem(TOKENS_KEY)).toBeNull();
	});
});
