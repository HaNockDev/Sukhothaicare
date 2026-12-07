import { Navigate, Outlet } from "react-router-dom";
import { getProfile, isApproved } from "../lib/authProfile";

/**
 * Route guard: everything except /register assumes an approved, logged-in
 * surveyor (Step1Surveyor auto-fills from it, ApproveDetail attributes
 * decisions to a reviewer, etc). Before Register.tsx existed that was a
 * hardcoded mock profile; now it's real local state, so there's a real
 * "not registered yet" state to handle — this sends anyone without an
 * approved profile to /register instead of letting them into a survey
 * flow that has no surveyor identity to attach to.
 */
export function RequireApprovedSurveyor() {
  const profile = getProfile();
  if (!isApproved(profile)) return <Navigate to="/register" replace />;
  return <Outlet />;
}
