import { Navigate, Outlet } from "react-router-dom";

import { getProfile, isApproved, isReviewer } from "@/services/authProfile";
import { hasSession } from "@/services/auth";

/**
 * Route guard: everything except /login and /register assumes an approved,
 * logged-in surveyor (Home.tsx's startNewSurvey auto-fills a new draft's
 * surveyor info from it, HouseholdDetail attributes decisions to a reviewer,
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

/**
 * Route guard for /admin/* — approving/rejecting other people's
 * registration requests is a reviewer-only action (see backend's
 * routes/admin.ts: every /admin route requires accessRole "reviewer").
 * This mirrors RequireApprovedSurveyor's checks, plus the extra
 * accessRole gate:
 *   1. no session -> /login
 *   2. session but not an approved account -> /register (same as the
 *      regular guard — a pending/rejected account can't be a reviewer
 *      either)
 *   3. approved but not a reviewer (the common case: a regular surveyor)
 *      -> / (home) — there's nothing for them at /admin, and surfacing a
 *      "forbidden" screen for a route they never had a link to is more
 *      confusing than just not landing them there in the first place.
 *   4. approved reviewer -> let them through.
 *
 * Note: `profile.accessRole` only exists once the cached profile was
 * saved by a build that knows about it — a reviewer whose last
 * login/register happened before this field existed would need to log
 * in again once for isReviewer() to see it.
 */
export function RequireReviewer() {
	const profile = getProfile();

	if (!hasSession()) return <Navigate replace to="/login" />;
	if (!isApproved(profile)) return <Navigate replace to="/register" />;
	if (!isReviewer(profile)) return <Navigate replace to="/" />;

	return <Outlet />;
}
