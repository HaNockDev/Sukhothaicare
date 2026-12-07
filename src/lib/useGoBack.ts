import { useNavigate } from "react-router-dom";

/**
 * Bug fix: every wizard screen's "ย้อนกลับ" used a hardcoded `backTo` route
 * pointing at "the previous step in a fresh new-household survey"
 * (Step1Surveyor -> "/", Step2Pin -> "/survey/surveyor", ...). That's fine
 * for the normal front-to-back survey flow, but the "แก้ไข" buttons added to
 * ApproveDetail jump *directly* into the middle of that chain (e.g. straight
 * to Member1Info to edit one member) — so back from there went to
 * "/survey/go-bag" (the step before Member1Info in a fresh survey), not back
 * to the approve screen the surveyor actually came from. From there, every
 * further "back" tap kept walking the fixed chain instead of retracing the
 * user's real path, which is what made it feel like you could never get
 * back to the home/approve screen you started from.
 *
 * Fix: go back through real browser/router history (how iOS's own
 * UINavigationController back button works — it pops whatever pushed the
 * current screen, not a hardcoded destination), and only fall back to the
 * static `fallback` route when there's no history entry to pop (e.g. the
 * screen was opened directly, with nothing pushed before it).
 */
export function useGoBack(fallback: string) {
  const navigate = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx;
    if (typeof idx === "number" && idx > 0) {
      navigate(-1);
    } else {
      navigate(fallback);
    }
  };
}
