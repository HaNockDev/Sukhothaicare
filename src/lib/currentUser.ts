import type { SurveyorRole } from "./types";

/**
 * Stand-in for a real login/session. The feedback was clear that the
 * surveyor's name shouldn't be typed in on every household — it should come
 * from the อสม. account they're logged in with, which an admin has already
 * approved during registration. This app doesn't have real auth yet (no
 * login screen, no backend user/session API), so until that's built, the
 * "logged-in surveyor" is this one hardcoded profile.
 *
 * When real login ships, replace this module's export with whatever reads
 * the actual session (e.g. from a JWT or a /me API call) — nothing else in
 * the app should need to change, since callers only ever import
 * `getCurrentSurveyor()`.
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

const MOCK_LOGGED_IN_SURVEYOR: CurrentSurveyor = {
  userId: "mock-user-001",
  firstName: "สมศรี",
  lastName: "ใจดี",
  defaultRole: "asm_apr",
  phone: "0812345678",
  lineId: "",
  address: "",
};

export function getCurrentSurveyor(): CurrentSurveyor {
  return MOCK_LOGGED_IN_SURVEYOR;
}
