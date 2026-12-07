import { Navigate, Outlet } from "react-router-dom";
import { getProfile, isApproved, isLoggedIn } from "../lib/authProfile";

/**
 * Route guard: everything except /login and /register assumes an approved,
 * logged-in surveyor (Step1Surveyor auto-fills from it, ApproveDetail
 * attributes decisions to a reviewer, etc).
 *
 * Checked in this order, so the very first thing anyone sees on a fresh
 * device/browser is the Login screen, not the registration form:
 *   1. not logged in (no session, including "never opened the app before")
 *      -> /login — Login.tsx itself sends not-yet-registered people on to
 *      /register from there.
 *   2. logged in but not an approved surveyor (pending/rejected/edge case)
 *      -> /register, which shows the right status screen.
 *   3. logged in + approved -> let them through.
 */
export function RequireApprovedSurveyor() {
  const profile = getProfile();
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  if (!isApproved(profile)) return <Navigate to="/register" replace />;
  return <Outlet />;
}
