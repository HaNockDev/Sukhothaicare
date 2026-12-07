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

// Base text sizes across the app were authored small (12–13px) for a dense
// desktop mockup. We don't have a reliable per-breakpoint CSS mechanism for
// adjusting that (every screen uses fixed-px Tailwind arbitrary values like
// text-[13px], which don't respond to the html root font-size), so the
// whole app is scaled with CSS `zoom` — see App.tsx — driven by this store
// value instead. An earlier revision defaulted this above 100% (115%
// mobile / 105% tablet) from field feedback that the authored sizes read
// too small; later feedback asked for the A+/A- control to simply start
// at 100% (i.e. exactly the authored sizes) on both, so both constants are
// kept — still separate knobs in case mobile and tablet need to diverge
// again later — but both set back to 1.
const TABLET_BREAKPOINT_PX = 768; // keep in sync with tailwind.config.ts `tablet`
export const DEFAULT_FONT_SCALE_MOBILE = 1.0;
export const DEFAULT_FONT_SCALE_TABLET = 1.0;

function defaultFontScale(): number {
  if (typeof window === "undefined") return DEFAULT_FONT_SCALE_MOBILE;
  return window.innerWidth >= TABLET_BREAKPOINT_PX
    ? DEFAULT_FONT_SCALE_TABLET
    : DEFAULT_FONT_SCALE_MOBILE;
}

export const useDraftStore = create<DraftState>((set, get) => ({
  draft: emptyHousehold(),
  activeMemberIndex: 0,
  fontScale: defaultFontScale(),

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
    set((s) => ({ fontScale: Math.min(1.6, Math.max(0.9, Math.round((s.fontScale + delta) * 100) / 100)) })),
}));
