import type { SurveyorRole } from "./types";

/**
 * Local stand-in for real account/auth infrastructure. There's no backend
 * user-registration or admin-approval API yet (sukhothaicare-backend only
 * has household sync/review endpoints), so this stores the surveyor's own
 * profile on-device and models the same "register, then wait for admin
 * approval" flow the real system should have — the Register screen is
 * built against this shape so swapping it for a real API later only means
 * changing this file, not the screens that read it.
 *
 * The "approve this demo registration" controls on the pending screen are
 * a deliberately-labeled local stand-in for the admin panel this app
 * doesn't have, so the rest of the app (which assumes a logged-in,
 * approved surveyor) stays fully usable without one.
 */
export type ProfileStatus = "pending_approval" | "approved" | "rejected";

export interface SurveyorProfile {
  userId: string;
  firstName: string;
  lastName: string;
  phone: string;
  lineId: string;
  address: string;
  role: SurveyorRole;
  roleOtherText: string;
  status: ProfileStatus;
  rejectReason?: string;
  submittedAt: string;
}

const KEY = "sukhothaicare:surveyorProfile";

export function getProfile(): SurveyorProfile | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SurveyorProfile;
  } catch {
    return null;
  }
}

export function saveProfile(p: SurveyorProfile) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function clearProfile() {
  localStorage.removeItem(KEY);
}

export function isApproved(p: SurveyorProfile | null): p is SurveyorProfile & { status: "approved" } {
  return p?.status === "approved";
}
