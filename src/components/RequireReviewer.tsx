import { Navigate, Outlet } from "react-router-dom";

import { getProfile, isApproved, isReviewer } from "@/services/authProfile";
import { hasSession } from "@/services/auth";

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
