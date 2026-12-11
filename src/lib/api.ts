import type { Household } from "./types";

import { getAccessToken, refreshAccessToken } from "./auth";

// Talks to the backend (sukhothaicare-backend repo), implementing the spec
// in docs/API.md. Every function here is best-effort: it never throws past
// its own boundary — the app is offline-first, so a failed network call
// just means "stays local, try again next sync" rather than a crash.
//
// Auth is now the real session from lib/auth.ts (JWT access token, 20 min)
// instead of the old fixed VITE_TEST_SURVEYOR_TOKEN/VITE_TEST_REVIEWER_TOKEN
// — those stopped working once the backend switched households.ts over to
// requireAuth (see sukhothaicare-backend README's "Auth" section). The
// `role` option below is now purely a client-side hint for which endpoints
// a surveyor-level session is expected to be allowed to call — the backend
// decides the actual permission from the token's own accessRole, not from
// anything this client sends.
//
// Configure via .env.local (see sukhothaicare-backend/README.md):
//   VITE_API_BASE_URL=https://sukhothaicare-backend.onrender.com/api/v1/vulnerable-households

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const apiConfigured = Boolean(BASE_URL);

function deviceId(): string {
  const key = "sukhothaicare_device_id";
  let id = localStorage.getItem(key);

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }

  return id;
}

type AuthFetchOpts = { method?: string; body?: BodyInit; json?: boolean };

async function doFetch(path: string, opts: AuthFetchOpts, token: string | null) {
  return fetch(`${BASE_URL}${path}`, {
    method: opts.method ?? "GET",
    headers: {
      ...(opts.json ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "X-Device-Id": deviceId(),
    },
    body: opts.body,
  });
}

// Shared by JSON and binary calls: same base URL and bearer token, and on a
// 401 (access token is only good for 20 minutes — see backend's lib/jwt.ts)
// refresh once and retry once, so a sync in progress doesn't fail on
// something this transparent to the person doing the survey. If another
// request already refreshed while this one was in flight, retry with that
// token instead of spending the new refresh token on a second refresh.
async function authFetch(path: string, opts: AuthFetchOpts): Promise<Response> {
  const used = getAccessToken();
  let res = await doFetch(path, opts, used);

  if (res.status === 401) {
    const current = getAccessToken();
    const fresh = current && current !== used ? current : await refreshAccessToken();

    if (fresh) res = await doFetch(path, opts, fresh);
  }

  return res;
}

async function call<T>(
  path: string,
  opts: { method?: string; role?: "surveyor" | "reviewer"; body?: unknown } = {}
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  if (!BASE_URL) return { ok: false, error: "VITE_API_BASE_URL is not set — running fully offline/local" };
  try {
    const res = await authFetch(path, {
      method: opts.method,
      json: true,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => null);

    if (!res.ok) return { ok: false, error: data?.error?.message ?? `HTTP ${res.status}` };

    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "network error" };
  }
}

export type UploadPhotoResult = { ok: true; assetId: string } | { ok: false; status: number; error: string };

export async function uploadPhoto(householdUuid: string, blob: Blob, clientPhotoId: string): Promise<UploadPhotoResult> {
  if (!BASE_URL) return { ok: false, status: 0, error: "VITE_API_BASE_URL is not set" };
  try {
    const form = new FormData();

    form.append("clientPhotoId", clientPhotoId); // idempotency key: a retry after a lost 201 returns 200 with the same assetId
    form.append("photo", blob, "photo.jpg");
    const res = await authFetch(`/households/${householdUuid}/photos`, { method: "POST", body: form });
    const data = await res.json().catch(() => null);

    if (res.ok && data?.assetId) return { ok: true, assetId: String(data.assetId) };

    return { ok: false, status: res.status, error: data?.error?.code ?? data?.error?.message ?? `HTTP ${res.status}` };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : "network error" };
  }
}

export async function fetchPhotoBlob(householdUuid: string, assetId: string): Promise<Blob | null> {
  if (!BASE_URL) return null;
  try {
    const res = await authFetch(`/households/${householdUuid}/photos/${encodeURIComponent(assetId)}`, {});

    return res.ok ? await res.blob() : null;
  } catch {
    return null;
  }
}

export async function syncHouseholds(households: Household[]) {
  return call<{ results: { householdUuid: string; status: string; displayCode?: string }[] }>("/households/sync", {
    method: "POST",
    role: "surveyor",
    body: { deviceId: deviceId(), households },
  });
}

export async function fetchHouseholds(params: { status?: string; updatedSince?: string } = {}) {
  // No `role` tag here on purpose (see the comment up top: it's a
  // client-side hint only, never actually sent). The backend itself scopes
  // this by the signed-in token — a surveyor gets back only the households
  // they own (ownerUserId from the token), a reviewer gets everything — so
  // this is safe to call from either kind of account, and
  // pullHouseholdReviewUpdates() in lib/db.ts relies on exactly that.
  const qs = new URLSearchParams(params as Record<string, string>).toString();

  return call<Household[]>(`/households${qs ? `?${qs}` : ""}`);
}

export async function patchSection(householdUuid: string, sectionKey: string, status: string, _reviewerName: string) {
  return call<Household>(`/households/${householdUuid}/sections/${encodeURIComponent(sectionKey)}`, {
    method: "PATCH",
    role: "reviewer",
    body: { status },
  });
}

export async function patchStatus(
  householdUuid: string,
  status: "approved" | "rejected",
  reviewerName: string,
  rejectReason?: string
) {
  return call<Household>(`/households/${householdUuid}/status`, {
    method: "PATCH",
    role: "reviewer",
    body: { status, rejectReason },
  });
}

export async function fetchAuditLog(householdUuid: string) {
  return call<unknown[]>(`/households/${householdUuid}/audit-log`, { role: "reviewer" });
}

// --- Admin: approving new surveyor/อสม. registrations (reviewer-only; see
// sukhothaicare-backend's routes/admin.ts and lib/authProfile.ts's
// isReviewer()) ---

export interface AdminSurveyor {
  userId: string;
  prefix: string;
  prefixOtherText: string;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  lineId: string;
  role: string;
  roleOtherText: string;
  status: "pending_approval" | "approved" | "rejected";
  rejectReason: string | null;
  submittedAt: string;
}

export async function fetchSurveyors(status: "pending_approval" | "approved" | "rejected" = "pending_approval") {
  return call<{ surveyors: AdminSurveyor[] }>(`/admin/surveyors?status=${status}`, { role: "reviewer" });
}

export async function approveSurveyor(userId: string) {
  return call<{ surveyor: AdminSurveyor }>(`/admin/surveyors/${userId}/approve`, { method: "POST", role: "reviewer" });
}

export async function rejectSurveyor(userId: string, rejectReason?: string) {
  return call<{ surveyor: AdminSurveyor }>(`/admin/surveyors/${userId}/reject`, {
    method: "POST",
    role: "reviewer",
    body: { rejectReason },
  });
}

export async function resetSurveyorPassword(userId: string) {
  return call<{ surveyor: AdminSurveyor; temporaryPassword: string }>(`/admin/surveyors/${userId}/reset-password`, {
    method: "POST",
    role: "reviewer",
  });
}
