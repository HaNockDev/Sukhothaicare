import type { ReactNode } from "react";

import { TabletSidebar } from "./TabletSidebar";
import { BottomNav } from "./BottomNav";

type Tab = "home" | "heatmap" | "approve" | "admin";

/**
 * Picks the right navigation chrome for the device instead of one layout
 * doing double duty (item 1 — mobile and iPad should genuinely differ, not
 * just reflow). Mobile: content fills the screen, BottomNav docked under
 * it. Tablet: a persistent left sidebar (TabletSidebar) sits beside the
 * content, which is how iPad's own apps (Mail, Notes, Settings) are built,
 * and BottomNav is hidden entirely rather than left in as dead UI.
 *
 * Wraps every top-level screen (Main, Heatmap, ApproveList) — each screen
 * still owns its own content layout, this only owns "what's around it".
 */
export function AppShell({ active, children }: { active: Tab; children: ReactNode }) {
  return (
    <div className="h-full flex">
      <TabletSidebar active={active} />
      <div className="flex-1 min-w-0 h-full flex flex-col">
        {children}
        <BottomNav active={active} />
      </div>
    </div>
  );
}
