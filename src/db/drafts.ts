import type { Household } from "@/types/household";

import { db } from "@/db/schema";

export const DRAFT_KEY = "current";

export interface DraftRow {
	key: string;
	value: {
		draft: Household;
		activeMemberIndex: number;
		mode?: "new" | "edit";
		base?: string | null;
	};
}

export interface PersistedDraft {
	draft: Household;
	activeMemberIndex: number;
	// Absent on rows saved before edit drafts were tracked: treat as "new".
	mode?: "new" | "edit";
	base?: string | null;
}

export async function saveDraft(d: PersistedDraft): Promise<void> {
	await db.drafts.put({
		key: DRAFT_KEY,
		value: {
			draft: d.draft,
			activeMemberIndex: d.activeMemberIndex,
			mode: d.mode,
			base: d.base,
		},
	});
}

export async function loadDraft(): Promise<PersistedDraft | undefined> {
	return (await db.drafts.get(DRAFT_KEY))?.value;
}

export async function clearDraft(): Promise<void> {
	await db.drafts.delete(DRAFT_KEY);
}
