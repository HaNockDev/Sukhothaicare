import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { saveProfile } from "@/services/authProfile";
import { getCurrentSurveyor } from "@/services/currentUser";
import { loadThaiAddress } from "@/utils/thaiAddress";

vi.mock("@/utils/thaiAddress", () => ({
	loadThaiAddress: vi.fn(),
	findSubdistrict: vi.fn(() => ({ code: "s1", name: "ในเมือง" })),
}));

const profile = {
	userId: "u1",
	prefix: "นาย",
	prefixOtherText: "",
	firstName: "สมชาย",
	lastName: "ใจดี",
	phone: "0812345678",
	email: "a@b.co",
	lineId: "line",
	addressText: "12 หมู่ 3",
	provinceCode: "64",
	districtCode: "6401",
	subdistrictCode: "s1",
	postalCode: "64000",
	role: "อสม.",
	roleOtherText: "",
	accessRole: "surveyor",
	status: "approved",
	submittedAt: "2026-01-01T00:00:00Z",
} as never;

beforeEach(() => {
	saveProfile(profile);
});

afterEach(() => {
	localStorage.clear();
	vi.restoreAllMocks();
});

describe("getCurrentSurveyor address prefill", () => {
	it("joins the free text and the subdistrict when the dataset loads", async () => {
		vi.mocked(loadThaiAddress).mockResolvedValue(undefined as never);
		expect((await getCurrentSurveyor())?.address).toBe("12 หมู่ 3 ต.ในเมือง");
	});

	it("keeps the free-text address and drops only the ต. part when the dataset fails", async () => {
		vi.mocked(loadThaiAddress).mockRejectedValue(new Error("offline"));
		vi.spyOn(console, "error").mockImplementation(() => {});
		expect((await getCurrentSurveyor())?.address).toBe("12 หมู่ 3");
	});
});
