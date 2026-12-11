import type { AuditLogEntry } from "@/types/audit";
import type { Household } from "@/types/household";
import type { DraftRow } from "@/db/drafts";
import type { PhotoRow } from "@/db/photos";

import Dexie, { type Table } from "dexie";

// Local-first storage. This is the "offline" half of the offline-first design:
// every write lands here first and is queued for sync; nothing waits on a network call.
class SukhothaiCareDB extends Dexie {
	households!: Table<Household, string>;
	auditLog!: Table<AuditLogEntry, number>;
	photos!: Table<PhotoRow, string>;
	drafts!: Table<DraftRow, string>;

	constructor() {
		super("sukhothaicare");
		this.version(1).stores({
			households: "householdUuid, review.status, syncMeta.syncedAt",
			auditLog: "++id, householdUuid, changedAt",
		});
		// v2: Main.tsx sorts the household list by syncMeta.lastModifiedAt, which
		// requires that keyPath to be indexed — it wasn't in v1, which crashed the
		// app on load with "KeyPath syncMeta.lastModifiedAt ... is not indexed".
		this.version(2).stores({
			households: "householdUuid, review.status, syncMeta.syncedAt, syncMeta.lastModifiedAt",
			auditLog: "++id, householdUuid, changedAt",
		});
		// v3: photos taken in the wizard are stored as Blobs so they survive reloads;
		// drafts keeps the in-progress survey (key "current") across reloads.
		this.version(3).stores({
			households: "householdUuid, review.status, syncMeta.syncedAt, syncMeta.lastModifiedAt",
			auditLog: "++id, householdUuid, changedAt",
			photos: "id, householdUuid, uploaded",
			drafts: "key",
		});
	}
}

export const db = new SukhothaiCareDB();
