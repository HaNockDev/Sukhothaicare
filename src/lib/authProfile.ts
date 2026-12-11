import type { SurveyorRole } from "./types";
import type { NamePrefix } from "./namePrefixes";

/**
 * On-device cache of the signed-in surveyor's profile, as last returned by
 * the real backend (sukhothaicare-backend's /auth/register, /auth/login,
 * /auth/me — see lib/auth.ts). This file no longer decides who's logged in
 * or approved — that's the access/refresh token pair in lib/auth.ts. This
 * is just "what the profile screen shows without waiting on a network
 * round-trip", refreshed every time auth.ts gets a fresh copy from the
 * server.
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
  accessRole: "surveyor" | "reviewer";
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

export function isReviewer(p: SurveyorProfile | null): boolean {
  return p?.accessRole === "reviewer";
}
