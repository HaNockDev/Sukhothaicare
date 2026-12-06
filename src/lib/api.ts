import type { Household } from "./types";

// Talks to the test backend (sukhothaicare-backend repo), implementing the
// spec in docs/API.md. Every function here is best-effort: it never throws
// past its own boundary — the app is offline-first, so a failed network call
// just means "stays local, try again next sync" rather than a crash.
//
// Configure via .env.local (see sukhothaicare-backend/README.md):
//   VITE_API_BASE_URL=http://localhost:4000/api/v1/vulnerable-households
//   VITE_TEST_SURVEYOR_TOKEN=test-surveyor-token
//   VITE_TEST_REVIEWER_TOKEN=test-reviewer-token

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string | undefined;
const SURVEYOR_TOKEN = import.meta.env.VITE_TEST_SURVEYOR_TOKEN as string | undefined;
const REVIEWER_TOKEN = import.meta.env.VITE_TEST_REVIEWER_TOKEN as string | undefined;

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

async function call<T>(
  path: string,
  opts: { method?: string; role?: "surveyor" | "reviewer"; body?: unknown; userId?: string } = {}
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  if (!BASE_URL) return { ok: false, error: "VITE_API_BASE_URL is not set — running fully offline/local" };
  const token = opts.role === "reviewer" ? REVIEWER_TOKEN : SURVEYOR_TOKEN;
  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      method: opts.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        "X-Device-Id": deviceId(),
        "X-User-Id": opts.userId ?? "unknown",
      },
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) return { ok: false, error: data?.error?.message ?? `HTTP ${res.status}` };
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "network error" };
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
  const qs = new URLSearchParams(params as Record<string, string>).toString();
  return call<Household[]>(`/households${qs ? `?${qs}` : ""}`, { role: "reviewer" });
}

export async function patchSection(householdUuid: string, sectionKey: string, status: string, reviewerName: string) {
  return call<Household>(`/households/${householdUuid}/sections/${encodeURIComponent(sectionKey)}`, {
    method: "PATCH",
    role: "reviewer",
    userId: reviewerName,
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
    userId: reviewerName,
    body: { status, rejectReason },
  });
}

export async function fetchAuditLog(householdUuid: string) {
  return call<unknown[]>(`/households/${householdUuid}/audit-log`, { role: "reviewer" });
}
