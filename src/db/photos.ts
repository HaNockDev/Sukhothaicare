import { db } from "@/db/schema";
import { saveHousehold } from "@/db/households";
import { DRAFT_KEY } from "@/db/drafts";

// A photo taken offline, kept as a Blob until it can be uploaded. `uploaded`
// is 0/1 (booleans are not valid IndexedDB keys); `failed` marks a permanent
// rejection (404, 409 PHOTO_LIMIT, 413, 415) that must not be retried.
export interface PhotoRow {
	id: string;
	householdUuid: string;
	blob: Blob;
	uploaded: 0 | 1;
	serverAssetId?: string;
	failed?: boolean;
}

export const MAX_PHOTOS = 6;

export const LOCAL_PREFIX = "local:";

export async function addLocalPhoto(householdUuid: string, blob: Blob): Promise<string> {
	const id = crypto.randomUUID();

	await db.photos.add({ id, householdUuid, blob, uploaded: 0 });

	return LOCAL_PREFIX + id;
}

export async function getLocalPhoto(assetId: string): Promise<Blob | undefined> {
	if (!assetId.startsWith(LOCAL_PREFIX)) return undefined;

	return (await db.photos.get(assetId.slice(LOCAL_PREFIX.length)))?.blob;
}

// Replaces `local:<id>` with the server id in the stored household, if still
// present. Returns true when it changed the household (which re-queues it
// for a push, so the server gets the server id).
export async function swapLocalRef(
	householdUuid: string,
	localId: string,
	serverId: string
): Promise<boolean> {
	const cur = await db.households.get(householdUuid);

	if (!cur || !cur.photos.some((p) => p.assetId === localId)) return false;
	cur.photos = cur.photos.map((p) => (p.assetId === localId ? { ...p, assetId: serverId } : p));
	await saveHousehold(cur);

	return true;
}

// Uploaded rows are kept while a draft may still reference local:<id>. A
// household saved from such a draft holds a stale ref; swap it before the
// push so a stale local id never overwrites a good server id.
export async function swapUploadedRefs(): Promise<number> {
	let swapped = 0;
	const done = await db.photos.where("uploaded").equals(1).toArray();

	for (const row of done) {
		if (!row.serverAssetId) continue;
		const changed = await db.transaction("rw", db.households, () =>
			swapLocalRef(row.householdUuid, LOCAL_PREFIX + row.id, row.serverAssetId!)
		);

		if (changed) swapped++;
	}

	return swapped;
}

// An uploaded row is only dead weight once nothing can still point at it:
// no household or persisted draft references `local:<id>`, and its household
// has synced with the server id in place (an unsynced household may still be
// edited or re-sent with a local ref).
export async function deleteSettledPhotoRows() {
	await db.transaction("rw", db.photos, db.households, db.drafts, async () => {
		const rows = await db.photos.where("uploaded").equals(1).toArray();

		if (rows.length === 0) return;
		const households = await db.households.toArray();
		const byUuid = new Map(households.map((h) => [h.householdUuid, h]));
		const draft = (await db.drafts.get(DRAFT_KEY))?.value.draft;

		for (const row of rows) {
			const localId = LOCAL_PREFIX + row.id;

			if (!row.serverAssetId) continue;
			if (households.some((h) => h.photos.some((p) => p.assetId === localId))) continue;
			if (draft?.photos.some((p) => p.assetId === localId)) continue;
			const owner = byUuid.get(row.householdUuid);

			if (!owner || owner.syncMeta.syncedAt === null) continue;
			if (!owner.photos.some((p) => p.assetId === row.serverAssetId)) continue;
			await db.photos.delete(row.id);
		}
	});
}
