import type { ReactNode } from "react";
import { getProfile } from "../../lib/authProfile";
import appLogo from "../../assets/login-logo-framed.jpg";

/**
 * App bar, redesigned per the attached reference (a blue, rounded-bottom
 * "hero" card — logo, greeting + name, notification bell) — item 3 of the
 * nav/app-bar redesign request, applied app-wide rather than to one
 * screen, since every top-level screen (Main/Heatmap/ApproveList/
 * AdminUsers) already shared this one component for its header.
 *
 * `greeting` is home-screen-only ("สวัสดี, <ชื่อ>" instead of a page
 * title) — every other screen keeps showing what screen you're on
 * (title/subtitle) rather than a greeting repeated on every page, while
 * still picking up the same blue hero chrome (logo, bell) for a
 * consistent look across the app. `trailing` keeps carrying whatever
 * small accessory pills a screen needs next to the bell (RoleBadge,
 * OnlineStatusPill, the font-size stepper) — unchanged from before, they
 * already render as light pills that read fine against the blue card.
 *
 * The bell is decorative for now: there's no notifications feature or
 * backend behind it yet, so it carries no badge/count rather than
 * fabricating one — it exists purely to match the reference's visual
 * language, and is a natural place to wire up real notifications later.
 */
export function LargeTitleBar({
  title,
  subtitle,
  trailing,
  greeting,
}: {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  greeting?: boolean;
}) {
  const profile = getProfile();
  const displayTitle = greeting && profile ? `สวัสดี, ${profile.firstName}` : title;

  return (
    <div className="flex-shrink-0 bg-primary rounded-b-[28px] shadow-lg px-4 pt-4 pb-4 tablet:px-8 tablet:pt-5 tablet:pb-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <img src={appLogo} alt="" className="w-9 h-9 rounded-xl object-cover flex-shrink-0 shadow-card" />
          <div className="text-[10.5px] font-semibold text-white/70 tracking-wide truncate">
            Sukhothaicare
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {trailing}
          <button
            aria-label="การแจ้งเตือน"
            className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
          </button>
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-[20px] font-bold text-white tracking-tight truncate leading-tight">
          {displayTitle}
        </div>
        {subtitle && <div className="text-[12.5px] text-white/75 mt-0.5 truncate">{subtitle}</div>}
      </div>
    </div>
  );
}
