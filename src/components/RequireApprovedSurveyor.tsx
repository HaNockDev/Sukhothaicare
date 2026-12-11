import { Navigate, Outlet } from "react-router-dom";

import { getProfile, isApproved } from "@/services/authProfile";
import { hasSession } from "@/services/auth";

/**
 * Route guard: everything except /login and /register assumes an approved,
 * logged-in surveyor (Main.tsx's startNewSurvey auto-fills a new draft's
 * surveyor info from it, ApproveDetail attributes decisions to a reviewer,
 * etc).
 *
 * Checked in this order, so the very first thing anyone sees on a fresh
 * device/browser is the Login screen, not the registration form:
 *   1. no session (no access/refresh token pair, including "never opened
 *      the app before") -> /login — Login.tsx itself sends not-yet-
 *      registered people on to /register from there.
 *   2. session exists but cached profile isn't approved (pending/rejected/
 *      edge case) -> /register, which shows the right status screen.
 *   3. session + approved -> let them through.
 *
 * A session only exists at all (see services/auth.ts) once /auth/login has
 * actually issued tokens, which only happens once the account is
 * approved — so in practice (2) mostly covers a profile cached from
 * /auth/register that hasn't gone through /login yet, not a stale
 * approved-then-revoked state.
 */
export function RequireApprovedSurveyor() {
	const profile = getProfile();

	if (!hasSession()) return <Navigate replace to="/login" />;
	if (!isApproved(profile)) return <Navigate replace to="/register" />;

	return <Outlet />;
}
