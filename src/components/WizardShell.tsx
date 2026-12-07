import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { WizardHeader } from "./WizardHeader";
import { useGoBack } from "../lib/useGoBack";

interface Props {
  title: string;
  subtitle: string;
  backTo: string;
  nextTo: string;
  nextLabel: string;
  progress?: { current: number; total: number };
  /** extra bar under the progress (e.g. member tabs) */
  extra?: ReactNode;
  offlineNotice?: boolean;
  children: ReactNode;
  onNext?: () => boolean | void; // return false to block navigation
}

/**
 * Responsive layout shell shared by every wizard step.
 *
 * Mobile  (< 768px): edge-to-edge single column, exactly like the phone
 *   mockups on the Design canvas.
 * Tablet/iPad (>= 768px): the form is capped at a comfortable reading width
 *   and centered, with generous side margins — the same pattern iPad apps
 *   use (Settings, Mail compose) instead of stretching a phone form full-bleed
 *   across a 1024px screen.
 */
export function WizardShell({
  title,
  subtitle,
  backTo,
  nextTo,
  nextLabel,
  progress,
  extra,
  offlineNotice,
  children,
  onNext,
}: Props) {
  const navigate = useNavigate();
  const goBack = useGoBack(backTo);

  const handleNext = () => {
    const ok = onNext ? onNext() : true;
    if (ok !== false) navigate(nextTo);
  };

  return (
    <div className="h-full flex flex-col bg-ink-50">
      <WizardHeader title={title} subtitle={subtitle} backTo={backTo} progress={progress} />
      {extra}
      {offlineNotice && (
        <div className="flex-shrink-0 mx-4 mt-2.5 tablet:mx-8 bg-success-bg border border-success/30 rounded-xl px-2.5 py-2 flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.3" className="flex-shrink-0">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span className="text-[11.5px] text-success">
            บันทึกในเครื่องแล้ว &middot; ข้อมูลจะไม่หายแม้ไม่มีสัญญาณ
          </span>
        </div>
      )}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:py-6">
        <div className="flex flex-col gap-4 tablet:max-w-xl tablet:mx-auto">{children}</div>
      </div>
      <div className="flex-shrink-0 bg-white border-t border-ink-100 px-4 py-3 pb-5 tablet:px-8">
        <div className="flex gap-2.5 tablet:max-w-xl tablet:mx-auto">
          <button
            onClick={goBack}
            className="flex-1 bg-white text-ink-700 border border-ink-100 rounded-xl py-3 text-[13.5px] font-semibold"
          >
            ย้อนกลับ
          </button>
          <button
            onClick={handleNext}
            className="flex-[2] bg-primary text-white rounded-xl py-3 text-[13.5px] font-bold"
          >
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
