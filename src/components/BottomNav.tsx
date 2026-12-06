import { useNavigate } from "react-router-dom";

type Tab = "home" | "heatmap" | "approve";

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
];

/**
 * Shared bottom navigation (mobile only — tablet uses the master-detail side
 * panes already built into Main/ApproveList instead).
 */
export function BottomNav({ active }: { active: Tab }) {
  const navigate = useNavigate();
  return (
    <div className="tablet:hidden flex-shrink-0 bg-white border-t border-ink-100 px-6 py-2 pb-5 flex items-center justify-around">
      {TABS.map((t) => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            onClick={() => navigate(t.to)}
            className={`flex flex-col items-center gap-0.5 ${isActive ? "text-primary" : "text-ink-400"}`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {t.icon}
            </svg>
            <span className="text-[9.5px] font-semibold">{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}
