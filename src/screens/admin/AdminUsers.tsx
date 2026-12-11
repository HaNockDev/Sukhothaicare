import { useEffect, useState } from "react";

import { AppShell } from "@/components/AppShell";
import { LargeTitleBar } from "@/components/ios/LargeTitleBar";
import { InsetList, InsetListRow } from "@/components/ios/InsetList";
import { StatusPill } from "@/components/StatusPill";
import { NAME_PREFIXES } from "@/lib/namePrefixes";
import { SURVEYOR_ROLES } from "@/lib/roles";
import {
  fetchSurveyors,
  approveSurveyor,
  rejectSurveyor,
  resetSurveyorPassword,
  type AdminSurveyor,
} from "@/lib/api";

const TABS: { key: AdminSurveyor["status"]; label: string }[] = [
  { key: "pending_approval", label: "รออนุมัติ" },
  { key: "approved", label: "อนุมัติแล้ว" },
  { key: "rejected", label: "ตีกลับ" },
];

function fullName(s: AdminSurveyor): string {
  const prefix = NAME_PREFIXES.find((p) => p.value === s.prefix)?.label ?? s.prefixOtherText;

  return `${prefix} ${s.firstName} ${s.lastName}`.trim();
}

function roleLabel(s: AdminSurveyor): string {
  return SURVEYOR_ROLES.find((r) => r.value === s.role)?.label ?? s.roleOtherText ?? s.role;
}

/**
 * The missing piece flagged during testing: until now, approving a new
 * อสม./อปพร. registration meant a reviewer calling the backend's
 * POST /admin/surveyors/:id/approve directly (curl/Postman) — there was no
 * screen for it. This is that screen: reviewer-only (see RequireReviewer),
 * three tabs mirroring the backend's `status` filter (GET
 * /admin/surveyors?status=...), one row per account with its full
 * registration details and the actions the backend exposes for it
 * (approve/reject with a reason/reset password). Everything here is a
 * direct, thin wrapper around sukhothaicare-backend's routes/admin.ts —
 * there's no separate "admin data model", just the same User documents
 * every other part of the app already works with.
 */
export default function AdminUsers() {
  const [tab, setTab] = useState<AdminSurveyor["status"]>("pending_approval");
  const [items, setItems] = useState<AdminSurveyor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [banner, setBanner] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const load = async (status: AdminSurveyor["status"]) => {
    setLoading(true);
    setLoadError(null);
    const res = await fetchSurveyors(status);

    setLoading(false);
    if (!res.ok) {
      setLoadError(res.error);
      setItems([]);

      return;
    }
    setItems(res.data.surveyors);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load() fetches then sets state; runs once per tab change, as before
    load(tab);
  }, [tab]);

  const doApprove = async (s: AdminSurveyor) => {
    setBusyId(s.userId);
    const res = await approveSurveyor(s.userId);

    setBusyId(null);
    if (!res.ok) {
      setBanner({ kind: "error", text: res.error });

      return;
    }
    setBanner({ kind: "ok", text: `อนุมัติ ${fullName(s)} แล้ว` });
    setItems((cur) => cur.filter((i) => i.userId !== s.userId));
  };

  const doReject = async (s: AdminSurveyor) => {
    setBusyId(s.userId);
    const res = await rejectSurveyor(s.userId, rejectReason.trim() || undefined);

    setBusyId(null);
    setRejectingId(null);
    setRejectReason("");
    if (!res.ok) {
      setBanner({ kind: "error", text: res.error });

      return;
    }
    setBanner({ kind: "ok", text: `ตีกลับคำขอของ ${fullName(s)} แล้ว` });
    setItems((cur) => cur.filter((i) => i.userId !== s.userId));
  };

  const doResetPassword = async (s: AdminSurveyor) => {
    setBusyId(s.userId);
    const res = await resetSurveyorPassword(s.userId);

    setBusyId(null);
    if (!res.ok) {
      setBanner({ kind: "error", text: res.error });

      return;
    }
    setBanner({
      kind: "ok",
      text: `รหัสผ่านชั่วคราวของ ${fullName(s)}: ${res.data.temporaryPassword} — แจ้งให้เจ้าของบัญชีทราบด้วยช่องทางที่ไว้ใจได้ (โทร/พบตัว) แล้วให้เปลี่ยนรหัสผ่านทันทีที่เข้าระบบได้`,
    });
  };

  return (
    <AppShell active="admin">
      <div className="flex-1 min-h-0 flex flex-col bg-ink-50">
        <LargeTitleBar subtitle="คำขอลงทะเบียน อสม./อปพร." title="อนุมัติผู้ใช้งาน" />

        <div className="flex-shrink-0 px-4 pt-3 tablet:px-8 tablet:max-w-2xl tablet:mx-auto tablet:w-full">
          <div className="flex gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`flex-1 text-[12.5px] font-bold rounded-full py-2 ${
                  tab === t.key ? "bg-primary text-white" : "bg-white text-ink-700 border border-ink-200"
                }`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {banner && (
            <div
              className={`mt-3 text-[12px] rounded-xl p-3 flex items-start justify-between gap-2 ${
                banner.kind === "ok" ? "bg-success-bg text-success" : "bg-danger-bg text-danger"
              }`}
            >
              <span className="flex-1">{banner.text}</span>
              <button className="font-bold flex-shrink-0" onClick={() => setBanner(null)}>
                ✕
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 tablet:px-8 tablet:max-w-2xl tablet:mx-auto tablet:w-full">
          {loading ? (
            <div className="text-center text-[12.5px] text-ink-400 mt-10">กำลังโหลด...</div>
          ) : loadError ? (
            <div className="text-center text-[12.5px] text-danger mt-10">
              โหลดรายชื่อไม่สำเร็จ: {loadError}
              <button className="block mx-auto mt-2 text-primary font-bold" onClick={() => load(tab)}>
                ลองใหม่
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center text-[12.5px] text-ink-400 mt-10">ไม่มีรายการในสถานะนี้</div>
          ) : (
            <InsetList>
              {items.map((s, i) => (
                <div key={s.userId} className={i === items.length - 1 ? "" : "border-b border-ink-100"}>
                  <InsetListRow
                    last
                    subtitle={`${s.phone} · ${roleLabel(s)}`}
                    title={fullName(s)}
                    trailing={<StatusPill status={s.status} />}
                  />
                  <div className="px-3.5 pb-3 -mt-1 flex flex-col gap-2">
                    <div className="text-[11.5px] text-ink-400">
                      อีเมล: {s.email || "—"} {s.lineId && `· LINE: ${s.lineId}`}
                    </div>
                    {s.status === "rejected" && s.rejectReason && (
                      <div className="text-[11.5px] text-danger">เหตุผลที่ตีกลับ: {s.rejectReason}</div>
                    )}

                    {rejectingId === s.userId ? (
                      <div className="flex flex-col gap-2">
                        <input
                          className="w-full box-border border border-ink-200 rounded-[9px] px-2.5 py-2 text-[12.5px] text-ink-900"
                          placeholder="เหตุผลที่ตีกลับ (ไม่บังคับ)"
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                        />
                        <div className="flex gap-2">
                          <button
                            className="flex-1 bg-danger text-white rounded-lg py-2 text-[12.5px] font-bold disabled:opacity-60"
                            disabled={busyId === s.userId}
                            onClick={() => doReject(s)}
                          >
                            {busyId === s.userId ? "กำลังบันทึก..." : "ยืนยันตีกลับ"}
                          </button>
                          <button
                            className="flex-1 bg-white border border-ink-200 text-ink-700 rounded-lg py-2 text-[12.5px] font-bold"
                            onClick={() => {
                              setRejectingId(null);
                              setRejectReason("");
                            }}
                          >
                            ยกเลิก
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-2 flex-wrap">
                        {tab === "pending_approval" && (
                          <button
                            className="flex-1 bg-primary text-white rounded-lg py-2 text-[12.5px] font-bold disabled:opacity-60"
                            disabled={busyId === s.userId}
                            onClick={() => doApprove(s)}
                          >
                            {busyId === s.userId ? "กำลังบันทึก..." : "อนุมัติ"}
                          </button>
                        )}
                        {tab !== "rejected" && (
                          <button
                            className="flex-1 bg-white border border-danger text-danger rounded-lg py-2 text-[12.5px] font-bold disabled:opacity-60"
                            disabled={busyId === s.userId}
                            onClick={() => setRejectingId(s.userId)}
                          >
                            ตีกลับ
                          </button>
                        )}
                        {tab === "approved" && (
                          <button
                            className="flex-1 bg-white border border-ink-200 text-ink-700 rounded-lg py-2 text-[12.5px] font-bold disabled:opacity-60"
                            disabled={busyId === s.userId}
                            onClick={() => doResetPassword(s)}
                          >
                            {busyId === s.userId ? "กำลังสร้าง..." : "รีเซ็ตรหัสผ่าน"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </InsetList>
          )}
        </div>
      </div>
    </AppShell>
  );
}
