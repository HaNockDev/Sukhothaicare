import { useNavigate } from "react-router-dom";

import { getProfile, isReviewer } from "@/lib/authProfile";

type Tab = "home" | "heatmap" | "approve" | "admin" | "account";

const TABS: { key: Tab; to: string; label: string; icon: React.ReactNode }[] = [
  {
    key: "home",
    to: "/",
    label: "หน้าแรก",
    icon: (
      <path d="M3 10l9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1V10z" />
    ),
  },
  {
    key: "heatmap",
    to: "/heatmap",
    label: "แผนที่",
    icon: <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6z" />,
  },
  {
    key: "approve",
    to: "/approve",
    label: "ตรวจสอบ",
    icon: <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />,
  },
  {
    key: "admin",
    to: "/admin/users",
    label: "ผู้ใช้งาน",
    icon: <path d="M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-3.13a4 4 0 10-4-4 4 4 0 004 4zm6 0a4 4 0 10-3.2-6.4" />,
  },
  {
    // The only way to log out: TabletSidebar's bottom profile button
    // already routes here (/register doubles as "my account" once
    // approved — see Register.tsx), but mobile had no equivalent entry
    // point into that screen at all, so there was no way to sign out from
    // a phone.
    key: "account",
    to: "/register",
    label: "บัญชี",
    icon: <path d="M20 21a8 8 0 00-16 0M12 11a4 4 0 100-8 4 4 0 000 8z" />,
  },
];

/**
 * Shared bottom navigation (mobile only — tablet uses the master-detail side
 * panes already built into Main/ApproveList instead). "admin" (approve/
 * reject new อสม./อปพร. registrations) and "approve" (approve/reject a
 * submitted household) both only show for a reviewer account — a plain
 * surveyor can add/edit/delete their own survey data but was never meant
 * to approve anything (item 5's explicit feedback). RequireReviewer
 * blocks both routes themselves too, this just keeps a surveyor from
 * seeing tabs that would bounce them straight back out.
 *
 * Redesigned as a floating pill per the attached Material reference
 * ("floating toolbar" — a rounded bar with its own elevation, inset from
 * the screen edges, rather than a flush docked bar spanning full-width).
 * Deliberately kept *in normal flow* (flex-shrink-0 on the outer wrapper)
 * rather than `fixed` — it still reserves the same vertical space in
 * AppShell's layout as the old docked bar did, so every screen that
 * relies on that space (Main's FAB clearance, scroll padding on
 * ApproveList/AdminUsers/Heatmap) keeps working unchanged; only the
 * visual shape changed, not the layout contract.
 */
export function BottomNav({ active }: { active: Tab }) {
  const navigate = useNavigate();
  const visibleTabs = isReviewer(getProfile())
    ? TABS
    : TABS.filter((t) => t.key !== "admin" && t.key !== "approve");

  return (
    <div className="tablet:hidden flex-shrink-0 px-3 pt-1 pb-3">
      <div
        className="bg-white rounded-full border border-ink-100 px-2 py-1.5 flex items-center justify-around"
        style={{ boxShadow: "0 10px 28px rgba(28,28,30,0.14)" }}
      >
        {visibleTabs.map((t) => {
          const isActive = t.key === active;

          return (
            <button
              key={t.key}
              className={`flex flex-col items-center gap-0.5 flex-1 rounded-full py-1.5 ${
                isActive ? "text-primary bg-primary-tint" : "text-ink-400"
              }`}
              onClick={() => navigate(t.to)}
            >
              <svg fill="none" height="19" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="19">
                {t.icon}
              </svg>
              <span className="text-[9px] font-semibold">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
