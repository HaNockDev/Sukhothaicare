import type { SurveyorRole } from "./types";
import type { NamePrefix } from "./namePrefixes";

import { saveProfile, clearProfile, getProfile, type SurveyorProfile, type ProfileStatus } from "./authProfile";

// Real backend auth (sukhothaicare-backend's /auth/* routes — see its
// README "Auth" section). This replaces the local-only register/login
// that used to live in authProfile.ts: that file now only caches the
// profile fields for display (Register.tsx's "my account" view,
// currentUser.ts), it no longer decides who's logged in or approved.
//
// Session = a short-lived JWT access token (sent as `Authorization: Bearer
// <token>` on every API call, see api.ts) + a long-lived opaque refresh
// token used to get a new access token once the old one expires. Both are
// device-local (localStorage) — there is no server-side "remember me"
// beyond the refresh token's own 90-day expiry.

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;
const TOKENS_KEY = "sukhothaicare:tokens";

interface StoredTokens {
  accessToken: string;
  refreshToken: string;
}

interface ApiUser {
  // The backend's publicUser() (routes/auth.ts) deliberately renames
  // Mongo's _id to userId before it ever reaches a client — this type
  // must match that, not the raw Mongoose document shape.
  userId: string;
  prefix: NamePrefix;
  prefixOtherText: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  lineId: string;
  addressText: string;
  provinceCode: string | null;
  districtCode: string | null;
  subdistrictCode: string | null;
  postalCode: string;
  role: SurveyorRole;
  roleOtherText: string;
  // "reviewer" accounts can see /admin/users (approve/reject other
  // registrations); every self-registered account is "surveyor" — there's
  // no self-service way to become a reviewer (see backend's admin.ts).
  accessRole: "surveyor" | "reviewer";
  status: ProfileStatus;
  rejectReason: string | null;
  submittedAt: string;
}

function apiUserToProfile(u: ApiUser): SurveyorProfile {
  return {
    userId: u.userId,
    prefix: u.prefix,
    prefixOtherText: u.prefixOtherText,
    firstName: u.firstName,
    lastName: u.lastName,
    phone: u.phone,
    email: u.email,
    lineId: u.lineId,
    addressText: u.addressText,
    provinceCode: u.provinceCode,
    districtCode: u.districtCode,
    subdistrictCode: u.subdistrictCode,
    postalCode: u.postalCode,
    role: u.role,
    roleOtherText: u.roleOtherText,
    accessRole: u.accessRole,
    status: u.status,
    rejectReason: u.rejectReason ?? undefined,
    submittedAt: u.submittedAt,
  };
}

function getTokens(): StoredTokens | null {
  const raw = localStorage.getItem(TOKENS_KEY);

  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredTokens;
  } catch {
    return null;
  }
}

function saveTokens(t: StoredTokens) {
  localStorage.setItem(TOKENS_KEY, JSON.stringify(t));
}

function clearTokens() {
  localStorage.removeItem(TOKENS_KEY);
}

export function getAccessToken(): string | null {
  return getTokens()?.accessToken ?? null;
}

export function hasSession(): boolean {
  return getTokens() !== null;
}

type ApiError = { code: string; message: string; field?: string };

async function post<T>(
  path: string,
  body: unknown,
  accessToken?: string
): Promise<{ ok: true; data: T } | { ok: false; error: ApiError; status: number }> {
  if (!BASE_URL) {
    return { ok: false, status: 0, error: { code: "NO_BACKEND", message: "VITE_API_BASE_URL ยังไม่ได้ตั้งค่า" } };
  }
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: data?.error ?? { code: "UNKNOWN", message: `HTTP ${res.status}` },
      };
    }

    return { ok: true, data: data as T };
  } catch (e) {
    return {
      ok: false,
      status: 0,
      error: { code: "NETWORK_ERROR", message: e instanceof Error ? e.message : "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้" },
    };
  }
}

export interface RegisterInput {
  prefix: NamePrefix;
  prefixOtherText: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
  lineId: string;
  addressText: string;
  provinceCode: string | null;
  districtCode: string | null;
  subdistrictCode: string | null;
  postalCode: string;
  role: SurveyorRole;
  roleOtherText: string;
}

export async function register(input: RegisterInput): Promise<{ ok: true } | { ok: false; error: ApiError }> {
  const res = await post<{ user: ApiUser }>("/auth/register", input);

  if (!res.ok) return res;
  saveProfile(apiUserToProfile(res.data.user));

  return { ok: true };
}

export type LoginResult =
  | { ok: true; approved: true }
  | { ok: true; approved: false; status: "pending_approval" | "rejected" }
  | { ok: false; error: ApiError };

export async function login(phone: string, password: string): Promise<LoginResult> {
  const res = await post<{ user: ApiUser; accessToken?: string; refreshToken?: string }>("/auth/login", {
    phone,
    password,
  });

  if (!res.ok) return res;
  saveProfile(apiUserToProfile(res.data.user));
  if (res.data.accessToken && res.data.refreshToken) {
    saveTokens({ accessToken: res.data.accessToken, refreshToken: res.data.refreshToken });

    return { ok: true, approved: true };
  }

  return { ok: true, approved: false, status: res.data.user.status as "pending_approval" | "rejected" };
}

/** Best-effort — called on explicit "ออกจากระบบ". Clears local session either way. */
export async function logout(): Promise<void> {
  const tokens = getTokens();

  if (tokens) {
    await post("/auth/logout", { refreshToken: tokens.refreshToken }).catch(() => undefined);
  }
  clearTokens();
  clearProfile();
}

/**
 * Exchanges the refresh token for a new access+refresh pair. Called by
 * api.ts when a request comes back 401 (access token expired — it's only
 * good for 20 minutes). Rotates the stored refresh token too, per the
 * backend's reuse-detection design (see sukhothaicare-backend README) — an
 * old refresh token is only ever valid once.
 */
let inflight: Promise<string | null> | null = null;

async function doRefresh(): Promise<string | null> {
  const tokens = getTokens();

  if (!tokens) return null;
  const res = await post<{ accessToken: string; refreshToken: string }>("/auth/refresh", {
    refreshToken: tokens.refreshToken,
  });

  if (!res.ok) {
    // Only a definite "no" from the server (400/401/403: expired, revoked or
    // reused) ends the session; clear it so the app falls back to /login.
    // A network error or a 5xx keeps the tokens: a volunteer with a weak
    // signal must not be logged out (and lose local data) because of it.
    if (res.status === 400 || res.status === 401 || res.status === 403) clearTokens();

    return null;
  }
  saveTokens({ accessToken: res.data.accessToken, refreshToken: res.data.refreshToken });

  return res.data.accessToken;
}

// Single flight: the refresh token is single-use (reuse detection), so
// concurrent 401s must share one request or the losers would look like a
// replayed token and kill the session.
export function refreshAccessToken(): Promise<string | null> {
  if (!inflight) {
    inflight = doRefresh().finally(() => {
      inflight = null;
    });
  }

  return inflight;
}

/**
 * Re-fetches the signed-in user from GET /auth/me and overwrites the
 * cached profile with it. Called (best-effort, fire-and-forget) on every
 * app boot — the cached profile is otherwise only ever refreshed by
 * logging in again, so anyone who stays signed in across a deploy that
 * added a profile field (accessRole, when the admin panel shipped) would
 * otherwise never see it without manually logging out and back in. Silent
 * no-op if there's no session or the request fails; the stale cached
 * profile is still better than nothing.
 *
 * Returns whether the cached profile actually changed, so a caller can
 * decide to re-render (the nav reads getProfile() directly, not through
 * React state, so a silent localStorage write alone wouldn't update it).
 */
export async function refreshProfile(): Promise<boolean> {
  const token = getAccessToken();

  if (!token || !BASE_URL) return false;
  try {
    let res = await fetch(`${BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });

    if (res.status === 401) {
      const fresh = await refreshAccessToken();

      if (!fresh) return false;
      res = await fetch(`${BASE_URL}/auth/me`, { headers: { Authorization: `Bearer ${fresh}` } });
    }
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as { user: ApiUser } | null;

    if (!data?.user) return false;
    const before = JSON.stringify(getProfile());
    const next = apiUserToProfile(data.user);

    saveProfile(next);

    return JSON.stringify(next) !== before;
  } catch {
    // offline or unreachable — keep the cached profile as-is
    return false;
  }
}

export interface ProfileUpdateInput {
  prefix?: NamePrefix;
  prefixOtherText?: string;
  firstName?: string;
  lastName?: string;
  lineId?: string;
  addressText?: string;
  provinceCode?: string | null;
  districtCode?: string | null;
  subdistrictCode?: string | null;
  postalCode?: string;
  role?: SurveyorRole;
  roleOtherText?: string;
}

/**
 * PATCH /auth/me — lets a signed-in surveyor correct their own profile
 * (everything Step1Surveyor used to ask them to re-confirm on every
 * household: name, role, LINE ID, address — but not phone/email, see the
 * backend route's own comment for why those stay out of self-service
 * editing). Same 401-then-refresh-then-retry-once pattern as
 * refreshProfile, since this can be called a while into a session whose
 * access token has since expired.
 */
export async function updateProfile(
  input: ProfileUpdateInput
): Promise<{ ok: true } | { ok: false; error: ApiError }> {
  const token = getAccessToken();

  if (!token || !BASE_URL) {
    return { ok: false, error: { code: "NO_SESSION", message: "ไม่พบเซสชันผู้ใช้" } };
  }
  const doPatch = async (accessToken: string) =>
    fetch(`${BASE_URL}/auth/me`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(input),
    });

  try {
    let res = await doPatch(token);

    if (res.status === 401) {
      const fresh = await refreshAccessToken();

      if (!fresh) return { ok: false, error: { code: "SESSION_EXPIRED", message: "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" } };
      res = await doPatch(fresh);
    }
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      return { ok: false, error: data?.error ?? { code: "UNKNOWN", message: `HTTP ${res.status}` } };
    }
    if (data?.user) saveProfile(apiUserToProfile(data.user));

    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: { code: "NETWORK_ERROR", message: e instanceof Error ? e.message : "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้" },
    };
  }
}

export async function forgotPassword(phone: string): Promise<void> {
  // Always succeeds from the caller's point of view — the backend
  // deliberately returns the same generic response whether or not the
  // phone has an account, so this never leaks who's registered.
  await post("/auth/forgot-password", { phone }).catch(() => undefined);
}

export async function resetPassword(
  phone: string,
  code: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: ApiError }> {
  const res = await post("/auth/reset-password", { phone, code, newPassword });

  if (!res.ok) return res;

  return { ok: true };
}
