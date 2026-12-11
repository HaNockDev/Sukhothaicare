import { db } from "@/db/schema";
import { DRAFT_KEY } from "@/db/drafts";
import { useDraftStore } from "@/stores/draft";

/**
 * Distinct households the server has not fully received: never synced
 * (syncMeta.syncedAt === null) or with at least one photo not yet uploaded.
 * An unsent photo counts only while a household or the saved draft still
 * references it; a row nothing points at (a photo removed from the draft)
 * would otherwise keep the count above zero forever.
 */
export async function countPendingHouseholds(): Promise<number> {
	const households = await db.households.toArray();
	const pending = new Set(
		households.filter((h) => h.syncMeta.syncedAt === null).map((h) => h.householdUuid)
	);
	const unsentPhotos = await db.photos.where("uploaded").equals(0).toArray();

	if (unsentPhotos.length === 0) return pending.size;

	const referenced = new Set(households.flatMap((h) => h.photos.map((p) => p.assetId)));
	const draft = (await db.drafts.get(DRAFT_KEY))?.value.draft;

	for (const p of draft?.photos ?? []) referenced.add(p.assetId);
	for (const p of unsentPhotos) {
		if (referenced.has("local:" + p.id)) pending.add(p.householdUuid);
	}

	return pending.size;
}

/** Wipes everything this device stored: used on logout so the next user starts clean. */
export async function clearLocalData(): Promise<void> {
	await db.transaction("rw", [db.households, db.auditLog, db.photos, db.drafts], async () => {
		await Promise.all([
			db.households.clear(),
			db.auditLog.clear(),
			db.photos.clear(),
			db.drafts.clear(),
		]);
	});
	useDraftStore.getState().resetDraft();
}
