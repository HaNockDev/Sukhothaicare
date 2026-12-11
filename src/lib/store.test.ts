import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "./db";
import { loadDraft } from "./draftPersistence";
import { useDraftStore, hydrateDraft, hasUnsavedDraft, flushDraftSave, isDraftPersistenceOn } from "./store";
import { emptyHousehold, type Household } from "./types";

beforeEach(async () => {
  await db.drafts.clear();
  hydrateDraft(undefined);
  useDraftStore.setState({ draft: emptyHousehold(), activeMemberIndex: 0, mode: "new", base: null });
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

  // The write is held open so the test sees whether the promise waits for it.
  async function storeWithSlowSave() {
    vi.resetModules();
    const finishers: (() => void)[] = [];
    const saveDraft = vi.fn(() => new Promise<void>((r) => finishers.push(r)));
    vi.doMock("./draftPersistence", () => ({ saveDraft, clearDraft: vi.fn(async () => undefined) }));
    const fresh = await import("./store");
    vi.doUnmock("./draftPersistence");
    fresh.hydrateDraft(undefined);
    return { fresh, saveDraft, finishAll: () => finishers.forEach((f) => f()) };
  }

  it("flushDraftSave settles only after the pending change is written", async () => {
    const { fresh, saveDraft, finishAll } = await storeWithSlowSave();
    fresh.useDraftStore.getState().setDraft((h) => ({ ...h, houseStructure: "stilt_house" }));
    let settled = false;
    const flushed = fresh.flushDraftSave().then(() => (settled = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(saveDraft).toHaveBeenCalledTimes(1);
    expect(settled).toBe(false);
    finishAll();
    await flushed;
    expect(settled).toBe(true);
  });

  it("flushDraftSave waits for a save that is already running", async () => {
    const { fresh, saveDraft, finishAll } = await storeWithSlowSave();
    fresh.useDraftStore.getState().setDraft((h) => ({ ...h, houseStructure: "two_story" }));
    await vi.advanceTimersByTimeAsync(400);
    expect(saveDraft).toHaveBeenCalledTimes(1);
    let settled = false;
    const flushed = fresh.flushDraftSave().then(() => (settled = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(false);
    finishAll();
    await flushed;
    expect(settled).toBe(true);
  });

  it("isDraftPersistenceOn is false until the draft is hydrated", async () => {
    vi.resetModules();
    const fresh = await import("./store");
    expect(fresh.isDraftPersistenceOn()).toBe(false);
    fresh.hydrateDraft(undefined);
    expect(fresh.isDraftPersistenceOn()).toBe(true);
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

  it("is false for a new draft that was only autofilled", () => {
    useDraftStore.getState().startNewDraft((h) => ({ ...h, surveyor: { ...h.surveyor, firstName: "สมชาย", phone: "0800000000" } }));
    expect(useDraftStore.getState().draft.surveyor.firstName).toBe("สมชาย");
    expect(useDraftStore.getState().mode).toBe("new");
    expect(hasUnsavedDraft()).toBe(false);
    useDraftStore.getState().setDraft((h) => ({ ...h, postalCode: "64000" }));
    expect(hasUnsavedDraft()).toBe(true);
  });

  it("is false for an unchanged edit draft and true once it is edited", () => {
    const saved = { ...emptyHousehold(), houseStructure: "two_story", postalCode: "64000" } as Household;
    useDraftStore.getState().loadDraft(saved);
    expect(useDraftStore.getState().mode).toBe("edit");
    expect(hasUnsavedDraft()).toBe(false);
    useDraftStore.getState().setDraft((h) => ({ ...h, postalCode: "64110" }));
    expect(hasUnsavedDraft()).toBe(true);
  });

  it("ignores key order when comparing with the base", () => {
    const saved = { ...emptyHousehold(), postalCode: "64000" };
    const reordered = Object.fromEntries(Object.entries(saved).reverse()) as unknown as Household;
    useDraftStore.getState().loadDraft(saved);
    useDraftStore.setState({ draft: reordered });
    expect(hasUnsavedDraft()).toBe(false);
  });
});

describe("hydrateDraft", () => {
  it("loads a legacy row without mode/base as a new draft", () => {
    const legacy = { ...emptyHousehold(), postalCode: "64000" };
    useDraftStore.setState({ mode: "edit", base: "stale" });
    hydrateDraft({ draft: legacy, activeMemberIndex: 0 });
    expect(useDraftStore.getState().mode).toBe("new");
    expect(hasUnsavedDraft()).toBe(true);

    useDraftStore.setState({ mode: "edit", base: "stale" });
    hydrateDraft({ draft: emptyHousehold(), activeMemberIndex: 0 });
    expect(hasUnsavedDraft()).toBe(false);
  });

  it("fills fields missing from a draft saved before a shape change", () => {
    const old = { householdUuid: "old-1", postalCode: "64000" } as unknown as Household;
    hydrateDraft({ draft: old, activeMemberIndex: 0 });
    const { draft } = useDraftStore.getState();
    expect(draft.householdUuid).toBe("old-1");
    expect(draft.postalCode).toBe("64000");
    expect(Array.isArray(draft.members)).toBe(true);
    expect(Array.isArray(draft.photos)).toBe(true);
  });

  it("keeps mode and base across a reload", async () => {
    vi.resetModules();
    const first = await import("./store");
    const persistence = await import("./draftPersistence");
    first.hydrateDraft(undefined);
    first.useDraftStore.getState().loadDraft({ ...emptyHousehold(), postalCode: "64000" });
    await vi.advanceTimersByTimeAsync(400);
    const row = (await persistence.loadDraft())!;
    expect(row.mode).toBe("edit");
    expect(typeof row.base).toBe("string");

    vi.resetModules();
    const second = await import("./store");
    second.hydrateDraft(await persistence.loadDraft());
    expect(second.useDraftStore.getState().mode).toBe("edit");
    expect(second.hasUnsavedDraft()).toBe(false);
  });
});
