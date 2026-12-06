import { useNavigate } from "react-router-dom";
import { useDraftStore } from "../lib/store";

interface Props {
  title: string;
  subtitle: string;
  backTo: string;
  /** current step index and total, drawn as a segmented progress bar (omit for static pages) */
  progress?: { current: number; total: number };
}

/**
 * Shared top bar for every wizard screen: back chevron, title/subtitle, and the
 * font-size stepper ("− A 100% A+") that mirrors the control already on
 * sukhothaicare.in.th. Keeping this one component is what makes "ปรับขนาด
 * ตัวอักษร" apply app-wide instead of being wired per-screen.
 */
export function WizardHeader({ title, subtitle, backTo, progress }: Props) {
  const navigate = useNavigate();
  const { fontScale, bumpFont } = useDraftStore();

  return (
    <div className="flex-shrink-0 bg-white border-b border-ink-100">
      <div className="flex items-center gap-2.5 px-4 py-2.5 tablet:px-8 tablet:py-3">
        <button
          aria-label="ย้อนกลับ"
          onClick={() => navigate(backTo)}
          className="w-8 h-8 flex items-center justify-center flex-shrink-0 text-ink-900"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-ink-900 truncate tablet:text-base">{title}</div>
          <div className="text-[11px] text-ink-400 truncate tablet:text-xs">{subtitle}</div>
        </div>
        <div className="flex items-center gap-0.5 bg-ink-50 border border-ink-100 rounded-full px-1.5 py-1 flex-shrink-0">
          <button
            aria-label="ลดขนาดตัวอักษร"
            onClick={() => bumpFont(-0.1)}
            className="w-[18px] h-[18px] text-ink-500 text-[11px] font-bold"
          >
            &minus;
          </button>
          <span className="text-[9px] text-ink-500 font-semibold px-0.5">
            A {Math.round(fontScale * 100)}%
          </span>
          <button
            aria-label="เพิ่มขนาดตัวอักษร"
            onClick={() => bumpFont(0.1)}
            className="w-[18px] h-[18px] text-ink-500 text-xs font-bold"
          >
            A+
          </button>
        </div>
      </div>
      {progress && (
        <div className="flex gap-1.5 px-4 pb-2.5 tablet:px-8">
          {Array.from({ length: progress.total }).map((_, i) => (
            <div
              key={i}
              className={`flex-1 h-[5px] rounded-full ${i < progress.current ? "bg-primary" : "bg-ink-100"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
