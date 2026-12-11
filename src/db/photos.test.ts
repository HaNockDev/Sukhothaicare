import { describe, expect, it } from "vitest";

import { addLocalPhoto, getLocalPhoto } from "@/db/photos";

describe("local photos", () => {
	it("stores a blob locally and reads it back", async () => {
		const id = await addLocalPhoto("hh1", new Blob(["hello"], { type: "image/jpeg" }));

		expect(id.startsWith("local:")).toBe(true);
		const blob = await getLocalPhoto(id);

		expect(blob!.size).toBe(5);
	});
});
