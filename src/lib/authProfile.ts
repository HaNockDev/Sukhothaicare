import type { SurveyorRole } from "./types";
import type { NamePrefix } from "./namePrefixes";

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
  prefix: NamePrefix;
  prefixOtherText: string;
  firstName: string;
  lastName: string;
  phone: string;
  // Required at registration specifically so "ลืมรหัสผ่าน" has somewhere to
  // send a recovery code to — see Register.tsx. The real backend's
  // forgot-password flow emails a fresh one-time code/link here rather than
  // asking the surveyor to store a code themselves at sign-up time.
  email: string;
  lineId: string;
  // Address split the same way household records are (see
  // ThaiAddressPicker / Step2Pin): free-text house number/moo/street, then
  // the three cascading จังหวัด/อำเภอ/ตำบล codes + the postal code that
  // comes with the subdistrict, instead of one free-text "ที่อยู่" field.
  addressText: string;
  provinceCode: string | null;
  districtCode: string | null;
  subdistrictCode: string | null;
  postalCode: string;
  role: SurveyorRole;
  roleOtherText: string;
  status: ProfileStatus;
  rejectReason?: string;
  submittedAt: string;
}

const KEY = "sukhothaicare:surveyorProfile";
// Separate from the profile itself: a registered+approved surveyor can still
// be "logged out" (session cleared) and has to go through /login again,
// without losing their registration. Keeps "have I registered/been
// approved" and "am I currently signed in on this device" as two different
// questions, which is what makes a real Login screen meaningful instead of
// just re-showing the registration form every time.
const SESSION_KEY = "sukhothaicare:loggedIn";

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
  localStorage.removeItem(SESSION_KEY);
}

export function isApproved(p: SurveyorProfile | null): p is SurveyorProfile & { status: "approved" } {
  return p?.status === "approved";
}

export function isLoggedIn(): boolean {
  return localStorage.getItem(SESSION_KEY) === "1";
}

export function login() {
  localStorage.setItem(SESSION_KEY, "1");
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}
