import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "./db";
import { loadDraft } from "./draftPersistence";
import { useDraftStore, hydrateDraft, hasUnsavedDraft, flushDraftSave } from "./store";
import { emptyHousehold } from "./types";

beforeEach(async () => {
  await db.drafts.clear();
  hydrateDraft(undefined);
  useDraftStore.setState({ draft: emptyHousehold(), activeMemberIndex: 0 });
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("draft persistence in the store", () => {
  it("saves the draft 400 ms after the last change", async () => {
    useDraftStore.getState().setDraft((h) => ({ ...h, houseStructure: "two_story" }));
    await vi.advanceTimersByTimeAsync(399);
    expect(await loadDraft()).toBeUndefined();
    useDraftStore.getState().setActiveMemberIndex(1);
    await vi.advanceTimersByTimeAsync(399);
    expect(await loadDraft()).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    const saved = await loadDraft();
    expect(saved!.draft.houseStructure).toBe("two_story");
    expect(saved!.activeMemberIndex).toBe(1);
  });

  it("does not persist before hydration, and hydrating keeps the saved draft", async () => {
    vi.resetModules();
    const fresh = await import("./store");
    const persistence = await import("./draftPersistence");
    const saved = emptyHousehold();
    saved.houseStructure = "stilt_house";
    await persistence.saveDraft({ draft: saved, activeMemberIndex: 3 });

    // an early change (before hydration) must not overwrite the saved draft
    fresh.useDraftStore.getState().setDraft((h) => ({ ...h, postalCode: "64000" }));
    await vi.advanceTimersByTimeAsync(1000);
    expect((await persistence.loadDraft())!.activeMemberIndex).toBe(3);

    fresh.hydrateDraft(await persistence.loadDraft());
    expect(fresh.useDraftStore.getState().activeMemberIndex).toBe(3);
    expect(fresh.useDraftStore.getState().draft.householdUuid).toBe(saved.householdUuid);
    await vi.advanceTimersByTimeAsync(1000);
    expect((await persistence.loadDraft())!.draft.houseStructure).toBe("stilt_house");
  });

  it("a failed load (never hydrated) followed by an edit writes nothing", async () => {
    vi.resetModules();
    const fresh = await import("./store");
    const persistence = await import("./draftPersistence");
    fresh.useDraftStore.getState().setDraft((h) => ({ ...h, postalCode: "64000" }));
    await vi.advanceTimersByTimeAsync(1000);
    fresh.flushDraftSave();
    await vi.advanceTimersByTimeAsync(1000);
    expect(await persistence.loadDraft()).toBeUndefined();
    expect(await db.drafts.count()).toBe(0);
  });

  it("resetDraft while not hydrated does not delete the stored draft", async () => {
    vi.resetModules();
    const fresh = await import("./store");
    const persistence = await import("./draftPersistence");
    await persistence.saveDraft({ draft: emptyHousehold(), activeMemberIndex: 2 });
    fresh.useDraftStore.getState().resetDraft();
    await vi.advanceTimersByTimeAsync(1000);
    expect((await persistence.loadDraft())!.activeMemberIndex).toBe(2);
  });

  it("resetDraft clears the persisted draft and cancels a pending save", async () => {
    useDraftStore.getState().setDraft((h) => ({ ...h, houseStructure: "two_story" }));
    await vi.advanceTimersByTimeAsync(400);
    expect(await loadDraft()).toBeDefined();

    useDraftStore.getState().setDraft((h) => ({ ...h, houseStructure: "stilt_house" }));
    useDraftStore.getState().resetDraft();
    await vi.advanceTimersByTimeAsync(1000);
    expect(await loadDraft()).toBeUndefined();
  });

  it("flushDraftSave writes a pending change immediately", async () => {
    useDraftStore.getState().setDraft((h) => ({ ...h, houseStructure: "two_story" }));
    flushDraftSave();
    await vi.advanceTimersByTimeAsync(0);
    expect((await loadDraft())!.draft.houseStructure).toBe("two_story");
  });
});

describe("hasUnsavedDraft", () => {
  it("is false for a blank draft and true after an edit", () => {
    expect(hasUnsavedDraft()).toBe(false);
    useDraftStore.getState().setDraft((h) => ({ ...h, postalCode: "64000" }));
    expect(hasUnsavedDraft()).toBe(true);
  });

  it("ignores ids and timestamps", () => {
    useDraftStore.setState({ draft: emptyHousehold() });
    expect(hasUnsavedDraft()).toBe(false);
  });
});
