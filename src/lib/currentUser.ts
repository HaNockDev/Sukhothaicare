import type { SurveyorRole } from "./types";
import { getProfile, isApproved } from "./authProfile";

/**
 * The Register screen now owns real account state (lib/authProfile.ts):
 * sign up → pending → admin-approved, stored on-device until there's a
 * real backend for it. This module just adapts that shape to what the
 * survey screens want — they only ever call `getCurrentSurveyor()` and
 * don't need to know that it's reading localStorage today.
 *
 * App.tsx gates every survey/approve route behind having an approved
 * profile (redirects to /register otherwise), so in practice this should
 * never return null where it's called from — but the type stays honest
 * about it instead of asserting.
 */
export interface CurrentSurveyor {
  userId: string;
  firstName: string;
  lastName: string;
  defaultRole: SurveyorRole;
  phone: string;
  lineId: string;
  address: string;
}

export function getCurrentSurveyor(): CurrentSurveyor | null {
  const profile = getProfile();
  if (!isApproved(profile)) return null;
  return {
    userId: profile.userId,
    firstName: profile.firstName,
    lastName: profile.lastName,
    defaultRole: profile.role,
    phone: profile.phone,
    lineId: profile.lineId,
    address: profile.address,
  };
}
