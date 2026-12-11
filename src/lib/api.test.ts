import { afterEach, describe, expect, it, vi } from "vitest";

const TOKENS_KEY = "sukhothaicare:tokens";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("authFetch on 401", () => {
  it("retries with a token refreshed by another request instead of refreshing again", async () => {
    localStorage.setItem(TOKENS_KEY, JSON.stringify({ accessToken: "old", refreshToken: "r1" }));
    const fetchMock = vi.fn(async (url: string, init: RequestInit) => {
      const auth = (init.headers as Record<string, string>).Authorization;

      if (auth === "Bearer old") {
        // Another request refreshed while this one was in flight.
        localStorage.setItem(TOKENS_KEY, JSON.stringify({ accessToken: "new", refreshToken: "r2" }));

        return new Response("{}", { status: 401 });
      }

      return new Response("[]", { status: 200 });
    });

    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();
    vi.stubEnv("VITE_API_BASE_URL", "http://api.test");
    const { fetchHouseholds } = await import("./api");

    expect(await fetchHouseholds()).toEqual({ ok: true, data: [] });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes("/auth/refresh"))).toBe(false);
    expect((fetchMock.mock.calls[1][1].headers as Record<string, string>).Authorization).toBe("Bearer new");
  });
});
