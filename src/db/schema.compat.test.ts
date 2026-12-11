import Dexie from "dexie";
import { describe, expect, it } from "vitest";

import { db } from "@/db/schema";
import { DRAFT_KEY, loadDraft } from "@/db/drafts";
import { emptyHousehold } from "@/utils/household";

// Guards on-device survey data: rows written by a raw Dexie opened with the
// stores strings of the CURRENT (v3) schema, copied here as literals, must read
// back unchanged through the app's db modules.
describe("Dexie schema compatibility", () => {
	it("reads rows written by a raw v3 database through the db modules", async () => {
		db.close();
		await Dexie.delete("sukhothaicare");

		const raw = new Dexie("sukhothaicare");

		raw.version(3).stores({
			households: "householdUuid, review.status, syncMeta.syncedAt, syncMeta.lastModifiedAt",
			auditLog: "++id, householdUuid, changedAt",
			photos: "id, householdUuid, uploaded",
			drafts: "key",
		});

		const household = emptyHousehold();
		const blob = new Blob(["photo-bytes"], { type: "image/jpeg" });
		const draft = {
			key: DRAFT_KEY,
			value: { draft: emptyHousehold(), activeMemberIndex: 1, mode: "new" as const },
		};

		// Pin the key path and every index string of all four tables against the
		// literal v3 schema above, so a changed stores() string fails here.
		await raw.open();
		for (const name of ["households", "auditLog", "photos", "drafts"]) {
			const expected = raw.table(name).schema;
			const actual = db.table(name).schema;

			expect(actual.primKey.src).toBe(expected.primKey.src);
			expect(actual.indexes.map((i) => i.src)).toEqual(expected.indexes.map((i) => i.src));
		}

		await raw.table("households").put(household);
		await raw
			.table("photos")
			.put({ id: "p1", householdUuid: household.householdUuid, blob, uploaded: 0 });
		await raw.table("drafts").put(draft);
		raw.close();

		await db.open();

		expect(db.verno).toBe(3);
		expect(await db.households.get(household.householdUuid)).toEqual(household);

		const photo = await db.photos.get("p1");

		expect(photo?.householdUuid).toBe(household.householdUuid);
		expect(photo?.uploaded).toBe(0);
		expect(photo?.blob.size).toBe(blob.size);
		expect(photo?.blob.type).toBe("image/jpeg");

		expect(await db.drafts.get(DRAFT_KEY)).toEqual(draft);
		expect(await loadDraft()).toEqual(draft.value);
	});
});
