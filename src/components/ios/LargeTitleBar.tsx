import type { ReactNode } from "react";

/**
 * iOS "large title" nav bar — the Settings/Mail/App Store style header:
 * a big bold title left-aligned near the top of the screen, with room for
 * trailing accessory controls (status pill, font control, add button) on
 * the same baseline as the title, like the edit/add buttons that sit next
 * to a large title in Apple's own apps.
 */
export function LargeTitleBar({
  title,
  subtitle,
  trailing,
}: {
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="flex-shrink-0 bg-white/90 backdrop-blur border-b border-ink-100 px-4 pt-3 pb-3 tablet:px-8">
      {/* Trailing accessories get their own row, right-aligned, above the
          title — same structure as Apple's own large-title bars (Settings,
          App Store). Putting them inline with the title squeezed the title
          down to a handful of characters whenever a status pill + font
          control were both present. */}
      {trailing && <div className="flex justify-end gap-2 mb-1">{trailing}</div>}
      <div className="min-w-0">
        <div className="text-[28px] font-bold text-ink-900 tracking-tight truncate">{title}</div>
        {subtitle && <div className="text-[13px] text-ink-400 mt-0.5 truncate">{subtitle}</div>}
      </div>
    </div>
  );
}
