import type { ReactNode } from "react";

/** iOS "insetGrouped" list group: an optional uppercase caption above a white
 * rounded card, rows inside divided by hairlines — the Settings-app look,
 * reused for the approve queue, approve detail, and the profile screen. */
export function InsetList({ caption, children }: { caption?: string; children: ReactNode }) {
  return (
    <div>
      {caption && <div className="text-[11px] font-semibold text-ink-400 uppercase tracking-wide px-1 mb-1.5">{caption}</div>}
      <div className="bg-white rounded-xl shadow-card overflow-hidden">{children}</div>
    </div>
  );
}

export function InsetListRow({
  leading,
  title,
  subtitle,
  trailing,
  chevron,
  onClick,
  last,
}: {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  onClick?: () => void;
  last?: boolean;
}) {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      className={`w-full flex items-center gap-2.5 px-3.5 py-3 text-left ${last ? "" : "border-b border-ink-100"}`}
      onClick={onClick}
    >
      {leading}
      <div className="flex-1 min-w-0">
        <div className="text-[13.5px] font-semibold text-ink-900 truncate">{title}</div>
        {subtitle && <div className="text-[11.5px] text-ink-400 truncate mt-0.5">{subtitle}</div>}
      </div>
      {trailing}
      {chevron && (
        <svg className="flex-shrink-0" fill="none" height="16" stroke="#C7C7CC" strokeWidth="2.5" viewBox="0 0 24 24" width="16">
          <path d="M9 6l6 6-6 6" />
        </svg>
      )}
    </Tag>
  );
}
