import { beforeEach, describe, expect, it } from "vitest";

import { db } from "./db";
import { saveDraft, loadDraft, clearDraft } from "./draftPersistence";
import { emptyHousehold } from "./types";

beforeEach(async () => {
  await db.drafts.clear();
});

describe("draft persistence", () => {
  it("round-trips the draft and the active member index", async () => {
    const draft = emptyHousehold();

    draft.houseStructure = "wood";
    await saveDraft({ draft, activeMemberIndex: 2 });

    const loaded = await loadDraft();

    expect(loaded!.activeMemberIndex).toBe(2);
    expect(loaded!.draft.houseStructure).toBe("wood");
    expect(loaded!.draft.householdUuid).toBe(draft.householdUuid);
  });

  it("resolves undefined after clearDraft", async () => {
    await saveDraft({ draft: emptyHousehold(), activeMemberIndex: 0 });
    await clearDraft();
    expect(await loadDraft()).toBeUndefined();
  });

  it("resolves undefined when nothing was saved", async () => {
    expect(await loadDraft()).toBeUndefined();
  });
});
