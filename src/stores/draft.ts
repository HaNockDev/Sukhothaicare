import type { Household, VulnerableMember } from "@/types/household";

import { create } from "zustand";

import { emptyHousehold, emptyMember } from "@/utils/household";
import {
	saveDraft as persistDraft,
	clearDraft as clearPersistedDraft,
	type PersistedDraft,
} from "@/db/drafts";

export type DraftMode = "new" | "edit";

interface DraftState {
	draft: Household;
	activeMemberIndex: number;
	// How the draft started: "new" is a fresh survey, "edit" a saved household
	// loaded for changes. `base` is a stable() snapshot taken at that point
	// (null means a blank household); hasUnsavedDraft() compares against it.
	mode: DraftMode;
	base: string | null;
	setDraft: (updater: (h: Household) => Household) => void;
	resetDraft: () => void;
	startNewDraft: (prefill?: (h: Household) => Household) => void;
	loadDraft: (h: Household) => void;
	setActiveMemberIndex: (i: number) => void;
	addMember: () => void;
	updateActiveMember: (updater: (m: VulnerableMember) => VulnerableMember) => void;
}

export const useDraftStore = create<DraftState>((set, get) => ({
	draft: emptyHousehold(),
	activeMemberIndex: 0,
	mode: "new",
	base: null,

	setDraft: (updater) => set((s) => ({ draft: updater(s.draft) })),

	resetDraft: () => {
		set({ draft: emptyHousehold(), activeMemberIndex: 0, mode: "new", base: null });
		// The subscription below just queued a save of the empty draft; drop it
		// and delete the persisted copy so a finished draft stops pinning photos.
		cancelPendingSave();
		// Never delete a stored draft that was not read successfully this session.
		if (hydrated)
			clearPersistedDraft().catch((e) => {
				// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
				console.error("clearing draft failed", e);
			});
	},

	// A fresh survey. The prefilled state (the surveyor autofill) is the base,
	// so a draft nobody has touched yet does not count as unsaved.
	startNewDraft: (prefill = (h) => h) => {
		get().resetDraft();
		const draft = prefill(emptyHousehold());

		set({ draft, mode: "new", base: stable(draft) });
	},

	loadDraft: (h) => set({ draft: h, activeMemberIndex: 0, mode: "edit", base: stable(h) }),

	setActiveMemberIndex: (i) => set({ activeMemberIndex: i }),

	addMember: () =>
		set((s) => {
			const members = [...s.draft.members, emptyMember()];

			return { draft: { ...s.draft, members }, activeMemberIndex: members.length - 1 };
		}),

	updateActiveMember: (updater) =>
		set((s) => {
			const members = s.draft.members.map((m, i) =>
				i === get().activeMemberIndex ? updater(m) : m
			);

			return { draft: { ...s.draft, members } };
		}),
}));

// ---- Draft persistence -------------------------------------------------

const SAVE_DEBOUNCE_MS = 400;
let hydrated = false;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastSave: Promise<void> = Promise.resolve();

function cancelPendingSave() {
	if (saveTimer !== null) clearTimeout(saveTimer);
	saveTimer = null;
}

function saveNow() {
	cancelPendingSave();
	const { draft, activeMemberIndex, mode, base } = useDraftStore.getState();

	lastSave = persistDraft({ draft, activeMemberIndex, mode, base }).catch((e) =>
		// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
		console.error("saving draft failed", e)
	);
}

/**
 * Writes any debounced draft change immediately (call when the page is
 * hidden or before a reload). Resolves once the latest write has finished.
 */
export function flushDraftSave(): Promise<void> {
	if (hydrated && saveTimer !== null) saveNow();

	return lastSave;
}

/** False when the saved draft could not be read at start-up, so nothing is saved this session. */
export function isDraftPersistenceOn(): boolean {
	return hydrated;
}

/**
 * Called once at start-up with whatever was persisted (or undefined). Until
 * it runs, store changes are not persisted, so the empty initial draft can
 * never overwrite a saved one.
 */
export function hydrateDraft(saved: PersistedDraft | undefined) {
	if (saved) {
		useDraftStore.setState({
			// Shallow merge: a draft saved before the Household shape gained a
			// field still gets that field's default instead of crashing a screen.
			draft: { ...emptyHousehold(), ...saved.draft },
			activeMemberIndex: saved.activeMemberIndex ?? 0,
			// Rows saved before mode/base existed are new drafts with a blank base.
			mode: saved.mode ?? "new",
			base: saved.mode ? (saved.base ?? null) : null,
		});
	}
	hydrated = true;
}

useDraftStore.subscribe((state, prev) => {
	if (!hydrated) return;
	if (
		state.draft === prev.draft &&
		state.activeMemberIndex === prev.activeMemberIndex &&
		state.mode === prev.mode &&
		state.base === prev.base
	) {
		return;
	}
	cancelPendingSave();
	saveTimer = setTimeout(saveNow, SAVE_DEBOUNCE_MS);
});

// Ids and timestamps differ on every emptyHousehold() call, so they do not
// count as edits. Keys are sorted so a record whose keys come back from the
// server or IndexedDB in another order still compares equal.
const VOLATILE_KEYS = new Set([
	"householdUuid",
	"memberId",
	"caregiverId",
	"createdOfflineAt",
	"lastModifiedAt",
]);

function stable(h: Household): string {
	return JSON.stringify(h, (k, v) => {
		if (VOLATILE_KEYS.has(k)) return undefined;
		if (v && typeof v === "object" && !Array.isArray(v)) {
			return Object.fromEntries(
				Object.keys(v)
					.sort()
					.map((key) => [key, v[key]])
			);
		}

		return v;
	});
}

/**
 * True when the draft differs from what it started as (a blank or autofilled
 * new survey, or the saved household it was loaded from) in anything but ids
 * and timestamps.
 */
export function hasUnsavedDraft(): boolean {
	const { draft, base } = useDraftStore.getState();

	return stable(draft) !== (base ?? stable(emptyHousehold()));
}
