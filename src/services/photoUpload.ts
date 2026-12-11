import { db } from "@/db/schema";
import { LOCAL_PREFIX, swapLocalRef } from "@/db/photos";
import { uploadPhoto } from "@/services/api";

// The server will never accept these, so retrying only burns data: 404 (not
// this user's household), 409 PHOTO_LIMIT, 413 too large, 415 wrong type.
function isPermanentFailure(res: { status: number; error: string }) {
	return (
		res.status === 404 ||
		res.status === 413 ||
		res.status === 415 ||
		(res.status === 409 && res.error === "PHOTO_LIMIT")
	);
}

// Uploads local photos of households that have synced once (they need a
// displayCode, i.e. the server knows them). Temporary failures stay queued;
// permanent ones are marked `failed` and skipped from then on. `swapped`
// counts households that now hold a server id and need another push.
export async function uploadNewPhotos(): Promise<{
	uploaded: number;
	failed: number;
	swapped: number;
}> {
	let uploaded = 0;
	let failed = 0;
	let swapped = 0;

	const rows = await db.photos
		.where("uploaded")
		.equals(0)
		.filter((r) => !r.failed)
		.toArray();

	for (const row of rows) {
		const household = await db.households.get(row.householdUuid);

		if (!household?.displayCode) continue;
		const localId = LOCAL_PREFIX + row.id;

		if (!household.photos.some((p) => p.assetId === localId)) continue;

		const res = await uploadPhoto(row.householdUuid, row.blob, row.id);

		if (!res.ok) {
			failed++;
			if (isPermanentFailure(res)) await db.photos.update(row.id, { failed: true });
			continue;
		}
		// Re-read inside the transaction so an edit made during the upload is kept.
		const changed = await db.transaction("rw", db.households, db.photos, async () => {
			const didSwap = await swapLocalRef(row.householdUuid, localId, res.assetId);

			await db.photos.update(row.id, { uploaded: 1, serverAssetId: res.assetId });

			return didSwap;
		});

		uploaded++;
		if (changed) swapped++;
	}

	return { uploaded, failed, swapped };
}
