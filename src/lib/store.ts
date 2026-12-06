import { create } from "zustand";
import { emptyHousehold, emptyMember, type Household, type VulnerableMember } from "./types";

interface DraftState {
  draft: Household;
  activeMemberIndex: number;
  fontScale: number; // 0.9 - 1.3, the "A- 100% A+" control from the design
  setDraft: (updater: (h: Household) => Household) => void;
  resetDraft: () => void;
  loadDraft: (h: Household) => void;
  setActiveMemberIndex: (i: number) => void;
  addMember: () => void;
  updateActiveMember: (updater: (m: VulnerableMember) => VulnerableMember) => void;
  bumpFont: (delta: number) => void;
}

export const useDraftStore = create<DraftState>((set, get) => ({
  draft: emptyHousehold(),
  activeMemberIndex: 0,
  fontScale: 1,

  setDraft: (updater) => set((s) => ({ draft: updater(s.draft) })),

  resetDraft: () => set({ draft: emptyHousehold(), activeMemberIndex: 0 }),

  loadDraft: (h) => set({ draft: h, activeMemberIndex: 0 }),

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

  bumpFont: (delta) =>
    set((s) => ({ fontScale: Math.min(1.3, Math.max(0.9, Math.round((s.fontScale + delta) * 100) / 100)) })),
}));
