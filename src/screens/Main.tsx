import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";

import { db, pullHouseholdReviewUpdates, pullAllHouseholdsForReviewer } from "@/lib/db";
import { syncAll } from "@/lib/sync";
import { useDraftStore, hasUnsavedDraft } from "@/lib/store";
import { getCurrentSurveyor } from "@/lib/currentUser";
import { getProfile, isReviewer } from "@/lib/authProfile";
import { householdTitle, householdSubtitle, householdRiskLevel, memberFullName } from "@/lib/types";
import { findDistrict, findSubdistrict } from "@/lib/thaiAddress";
import { StatusPill, RiskDot } from "@/components/StatusPill";
import { AppShell } from "@/components/AppShell";
import { OnlineStatusPill } from "@/components/OnlineStatusPill";
import { RoleBadge } from "@/components/RoleBadge";
import { HouseIcon } from "@/components/HouseIcon";
import { SegmentedControl } from "@/components/ios/SegmentedControl";
import { LargeTitleBar } from "@/components/ios/LargeTitleBar";
import { SearchableSelect } from "@/components/FormPrimitives";

type Filter = "all" | "pending_review" | "critical_red" | "unsynced" | "approved" | "rejected";

/**
 * Household list / home screen.
 *
 * Mobile: single scrolling list, FAB to start a new survey, bottom tab bar
 * (via AppShell).
 * Tablet/iPad (>= 768px): AppShell swaps the bottom tab bar for a
 * persistent sidebar, and this screen additionally keeps its own
 * master-detail split — the list stays in a fixed left column and the
 * selected household's summary renders in a detail pane on the right, the
 * same pattern Mail/Notes/Settings use on iPad so the big screen isn't
 * just a stretched phone list.
 */
export default function Main() {
  const navigate = useNavigate();
  // A reviewer's job is approving/rejecting what surveyors already
  // submitted — not surveying households themselves, so the FAB below
  // ("start new survey") is surveyor-only. A reviewer still sees the same
  // household list/detail UI here on "/" (per explicit feedback: reviewers
  // should see every household in the system as cards, tap one to open
  // ApproveDetail and approve member-by-member — the same flow a surveyor
  // uses to view their own), just sourced from every household in the
  // system instead of only this device's own, and filtered by review
  // outcome instead of sync/risk (see FILTERS below). See
  // lib/db.ts#pullAllHouseholdsForReviewer for how a reviewer's local
  // IndexedDB actually gets populated with every household — without that,
  // a reviewer's own device (never used to survey anything) would have
  // nothing in it to show here at all.
  const reviewer = isReviewer(getProfile());
  const { startNewDraft, fontScale, bumpFont } = useDraftStore();
  const [filter, setFilter] = useState<Filter>("all");
  // Item 1: a finer-grained area filter alongside the status/risk one
  // above — independent dimensions, so both can be active together
  // (e.g. "รอตรวจ" + a specific ตำบล). Options are built from whatever
  // districts/subdistricts actually appear in the loaded households
  // (below), not the full nationwide dataset, so there's never a filter
  // option that would just show an empty list.
  const [districtFilter, setDistrictFilter] = useState<string | null>(null);
  const [subdistrictFilter, setSubdistrictFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const households = useLiveQuery(() => db.households.orderBy("syncMeta.lastModifiedAt").reverse().toArray(), []) ?? [];
  const unsyncedCount = households.filter((h) => h.syncMeta.syncedAt === null).length;

  const districtOptions = Array.from(
    new Map(
      households
        .filter((h) => h.districtCode)
        .map((h) => [h.districtCode as string, findDistrict(h.provinceCode, h.districtCode)?.name ?? h.districtCode as string])
    ).entries()
  ).map(([code, name]) => ({ code, name }));

  const subdistrictOptions = Array.from(
    new Map(
      households
        .filter((h) => h.subdistrictCode && (!districtFilter || h.districtCode === districtFilter))
        .map((h) => [h.subdistrictCode as string, findSubdistrict(h.provinceCode, h.districtCode, h.subdistrictCode)?.name ?? h.subdistrictCode as string])
    ).entries()
  ).map(([code, name]) => ({ code, name }));

  const filtered = households.filter((h) => {
    if (filter === "pending_review" && !(h.review.status === "pending_review" || h.review.status === "submitted")) return false;
    if (filter === "approved" && h.review.status !== "approved") return false;
    if (filter === "rejected" && h.review.status !== "rejected") return false;
    if (filter === "critical_red" && !h.members.some((m) => m.riskLevel === "critical_red")) return false;
    if (filter === "unsynced" && h.syncMeta.syncedAt !== null) return false;
    if (districtFilter && h.districtCode !== districtFilter) return false;
    if (subdistrictFilter && h.subdistrictCode !== subdistrictFilter) return false;

    return true;
  });

  const selected = filtered.find((h) => h.householdUuid === selectedId) ?? filtered[0] ?? null;

  // "ข้อมูลผู้สำรวจ" used to be a mandatory first screen asking the อสม. to
  // confirm/type their own name, role and phone on every single household —
  // all of which was already available from their logged-in account anyway,
  // so the screen was just unneeded friction before the real survey could
  // start. The same backfill now runs right here, and "start new survey"
  // goes straight to the location step; fixing one of these fields now
  // happens once, on the account's own profile screen (/register's
  // approved view — reachable from the ผู้สำรวจ card's "แก้ไข" button in
  // Review.tsx, or the "บัญชี" tab), not per household.
  const startNewSurvey = () => {
    // A draft recovered after a reload/kill is still in the store; let the
    // user resume it instead of silently deleting it. An edit draft resumes
    // at the review step, where it is saved back over its household. A draft
    // nobody changed (including an untouched edit) is replaced silently.
    if (
      hasUnsavedDraft() &&
      window.confirm("มีแบบสำรวจที่ยังทำไม่เสร็จ กด ตกลง เพื่อทำต่อ หรือ ยกเลิก เพื่อเริ่มแบบใหม่ (แบบเดิมจะถูกลบ)")
    ) {
      navigate(useDraftStore.getState().mode === "edit" ? "/survey/review" : "/survey/pin");

      return;
    }
    const current = getCurrentSurveyor();

    startNewDraft(
      current
        ? (h) => ({
            ...h,
            surveyor: {
              ...h.surveyor,
              userId: current.userId,
              firstName: current.firstName,
              lastName: current.lastName,
              role: h.surveyor.role ?? current.defaultRole,
              phone: h.surveyor.phone || current.phone,
              lineId: h.surveyor.lineId || current.lineId,
              address: h.surveyor.address || current.address,
            },
          })
        : undefined
    );
    navigate("/survey/pin");
  };

  // App.tsx's background sync only ever runs once on app boot and on the
  // browser's 'online' *event* — a transition from offline to online, not
  // "is currently online". So if the very first attempt silently failed
  // (slow/cold backend, a token not refreshed in time, ...) and the
  // connection was never actually lost and regained since, nothing retries
  // it — "มีสัญญาณ" (having a signal right now) isn't itself a trigger.
  // Two extra, more generous retry points, on top of that: automatically,
  // every time this screen (the household list) is opened — so just
  // navigating back to it is enough to pick a stuck record back up — and
  // manually via the button below, which — unlike the background sync —
  // actually surfaces why it didn't work instead of failing silently.
  const runSync = async () => {
    setSyncing(true);
    setSyncError(null);
    if (!navigator.onLine) {
      setSyncing(false);
      setSyncError("อุปกรณ์นี้ออฟไลน์อยู่ — เครื่องคิดว่ายังไม่มีสัญญาณอินเทอร์เน็ต");

      return;
    }
    const result = await syncAll();

    // Also pull: a household this device already pushed can have been
    // approved/rejected by a reviewer elsewhere since — without this, the
    // "รอ sync" badge never clears even though the push itself succeeded
    // and there's nothing actually still pending. See lib/db.ts.
    await pullHouseholdReviewUpdates();
    // A reviewer additionally needs every household in the system, not
    // just ones already in this device's local IndexedDB — see
    // lib/db.ts#pullAllHouseholdsForReviewer.
    if (reviewer) await pullAllHouseholdsForReviewer();
    setSyncing(false);
    if (result.error) setSyncError(result.error);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial sync on mount, as before
    runSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reviewer cares about review outcome (what still needs a decision, what
  // was approved/rejected) — risk level and local sync state are a
  // surveyor's own concerns, not relevant to a reviewer looking at every
  // household in the system.
  const FILTERS: { value: Filter; label: string }[] = reviewer
    ? [
        { value: "all", label: "ทั้งหมด" },
        { value: "pending_review", label: "รอตรวจ" },
        { value: "approved", label: "อนุมัติแล้ว" },
        { value: "rejected", label: "ตีกลับ" },
      ]
    : [
        { value: "all", label: "ทั้งหมด" },
        { value: "pending_review", label: "รอตรวจ" },
        { value: "critical_red", label: "เสี่ยงสูง" },
        { value: "unsynced", label: "ไม่ sync" },
      ];

  return (
    <AppShell active="home">
      <div className="flex-1 min-h-0 flex flex-col bg-ink-50">
        <LargeTitleBar
          greeting
          subtitle="ระบบเก็บข้อมูลกลุ่มเปราะบาง"
          title="ระบบเก็บข้อมูลกลุ่มเปราะบาง"
          trailing={
            <>
              <RoleBadge />
              <OnlineStatusPill />
              <div className="flex items-center gap-0.5 bg-white/15 border border-white/20 rounded-full px-1.5 py-1 flex-shrink-0">
                <button className="w-[18px] h-[18px] text-white text-[11px] font-bold" onClick={() => bumpFont(-0.1)}>
                  &minus;
                </button>
                <span className="text-[9px] text-white font-semibold px-0.5">A {Math.round(fontScale * 100)}%</span>
                <button className="w-[18px] h-[18px] text-white text-xs font-bold" onClick={() => bumpFont(0.1)}>
                  A+
                </button>
              </div>
            </>
          }
        />

        {!reviewer && unsyncedCount > 0 && (
          <div className="flex-shrink-0 mx-4 mt-2.5 tablet:mx-8 bg-pending-bg border border-pending-text/20 rounded-xl px-2.5 py-2">
            <div className="flex items-center gap-2">
              <svg className="flex-shrink-0" fill="none" height="15" stroke="#92400E" strokeWidth="2.3" viewBox="0 0 24 24" width="15">
                <path d="M12 8v5M12 16.5h.01M10.3 3.9L2.8 17a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
              </svg>
              <span className="text-[11.5px] text-pending-text flex-1">
                มี {unsyncedCount} ครัวเรือนยังไม่ได้ sync ขึ้นระบบกลาง
              </span>
              <button
                className="flex-shrink-0 bg-pending-text text-white text-[11px] font-bold rounded-full px-3 py-1.5 disabled:opacity-60"
                disabled={syncing}
                onClick={runSync}
              >
                {syncing ? "กำลังซิงค์..." : "ซิงค์ตอนนี้"}
              </button>
            </div>
            {syncError && (
              <div className="text-[11px] text-danger mt-1.5">ซิงค์ไม่สำเร็จ: {syncError}</div>
            )}
          </div>
        )}

        <div className="flex-shrink-0 px-4 py-2.5 tablet:px-8">
          <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} />
        </div>

        {/* Item 1: area filter — only shown once there's more than one
            district among the loaded households, since a single-district
            dataset has nothing to filter by. */}
        {districtOptions.length > 0 && (
          <div className="flex-shrink-0 px-4 pb-2.5 tablet:px-8 grid grid-cols-2 gap-2">
            <SearchableSelect
              options={[{ code: "", name: "ทุกอำเภอ" }, ...districtOptions]}
              placeholder="กรองตามอำเภอ"
              value={districtFilter}
              onChange={(code) => {
                setDistrictFilter(code || null);
                setSubdistrictFilter(null);
              }}
            />
            <SearchableSelect
              options={[{ code: "", name: "ทุกตำบล" }, ...subdistrictOptions]}
              placeholder="กรองตามตำบล"
              value={subdistrictFilter}
              onChange={(code) => setSubdistrictFilter(code || null)}
            />
          </div>
        )}

        {/* body: list (+ detail pane on tablet) — shared between both
            roles; `households` is sourced differently per role (this
            device's own survey work vs. every household in the system,
            pulled in by pullAllHouseholdsForReviewer) but the card UI and
            the "tap to open ApproveDetail" flow are identical. */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          <div className={`flex-1 min-w-0 overflow-y-auto no-scrollbar px-4 ${reviewer ? "pb-6" : "pb-24"} tablet:pb-6 tablet:px-8 tablet:flex-none tablet:w-[340px] tablet:border-r tablet:border-ink-100`}>
            {filtered.length === 0 && (
              <div className="text-center text-[12.5px] text-ink-400 mt-10">
                ยังไม่มีข้อมูลครัวเรือนในหมวดนี้
              </div>
            )}
            <div className="flex flex-col gap-2.5">
              {filtered.map((h) => (
                <button
                  key={h.householdUuid}
                  className={`w-full text-left bg-white rounded-xl px-3.5 py-3 shadow-card ${
                    selected?.householdUuid === h.householdUuid ? "border-[1.5px] border-primary" : "border border-transparent"
                  }`}
                  onClick={() => {
                    setSelectedId(h.householdUuid);
                    // on mobile there's no detail pane, so go straight to the approve screen
                    if (window.innerWidth < 768) navigate(`/approve/${h.householdUuid}`);
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    {/* Item 4: a house glyph marks this as a household row,
                        not a person row — the risk dot still carries the
                        severity color, the house icon carries "this is a
                        household." */}
                    <div className="w-8 h-8 rounded-lg bg-primary-tint flex items-center justify-center flex-shrink-0 mt-0.5">
                      <HouseIcon className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <RiskDot level={householdRiskLevel(h)} />
                        <span className="text-[13px] font-bold text-ink-900 truncate">{householdTitle(h)}</span>
                      </div>
                      <div className="text-[11px] text-ink-400 mt-0.5 truncate">{householdSubtitle(h)}</div>
                    </div>
                    <StatusPill status={h.review.status} unsynced={h.syncMeta.syncedAt === null} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* tablet detail pane */}
          <div className="hidden tablet:block flex-1 min-w-0 overflow-y-auto no-scrollbar px-8 py-6">
            {selected ? (
              <div className="max-w-xl">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-7 h-7 rounded-lg bg-primary-tint flex items-center justify-center flex-shrink-0">
                    <HouseIcon className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <RiskDot level={householdRiskLevel(selected)} />
                  <h2 className="text-lg font-bold text-ink-900">{householdTitle(selected)}</h2>
                  <StatusPill status={selected.review.status} unsynced={selected.syncMeta.syncedAt === null} />
                </div>
                <div className="text-[13px] text-ink-500 mb-4">{householdSubtitle(selected)}</div>
                <div className="bg-white rounded-xl shadow-card p-4 mb-3">
                  <div className="text-[12px] font-bold text-ink-900 mb-2">สมาชิกในครัวเรือน ({selected.members.length})</div>
                  <div className="flex flex-col gap-2">
                    {selected.members.map((m) => (
                      <div key={m.memberId} className="flex items-center gap-2 text-[12.5px] text-ink-700">
                        <RiskDot level={m.riskLevel} />
                        {memberFullName(m) || "(ยังไม่ระบุชื่อ)"}
                      </div>
                    ))}
                  </div>
                </div>
                <button
                  className="bg-primary text-white rounded-xl px-4 py-2.5 text-[13px] font-bold"
                  onClick={() => navigate(`/approve/${selected.householdUuid}`)}
                >
                  เปิดดูรายละเอียด / ตรวจสอบ
                </button>
              </div>
            ) : (
              <div className="text-[12.5px] text-ink-400">เลือกครัวเรือนทางซ้ายเพื่อดูรายละเอียด</div>
            )}
          </div>
        </div>

        {/* FAB — surveyor only: a reviewer doesn't survey households, only
            reviews what's already submitted (see `reviewer` above). */}
        {!reviewer && (
          <button
            aria-label="เริ่มสำรวจครัวเรือนใหม่"
            className="fixed bottom-20 right-5 tablet:bottom-8 tablet:right-8 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-lg"
            style={{ boxShadow: "0 6px 16px rgba(10,108,191,0.35)" }}
            onClick={startNewSurvey}
          >
            <svg fill="none" height="24" stroke="currentColor" strokeWidth="2.3" viewBox="0 0 24 24" width="24">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        )}
      </div>
    </AppShell>
  );
}
