import { db } from "./db";
import type { Household } from "./types";

export const DRAFT_KEY = "current";

export interface PersistedDraft {
  draft: Household;
  activeMemberIndex: number;
}

export async function saveDraft(d: PersistedDraft): Promise<void> {
  await db.drafts.put({ key: DRAFT_KEY, value: { draft: d.draft, activeMemberIndex: d.activeMemberIndex } });
}

export async function loadDraft(): Promise<PersistedDraft | undefined> {
  return (await db.drafts.get(DRAFT_KEY))?.value;
}

export async function clearDraft(): Promise<void> {
  await db.drafts.delete(DRAFT_KEY);
}
