import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db, trySyncPendingHouseholds, pullHouseholdReviewUpdates } from "../lib/db";
import { useDraftStore } from "../lib/store";
import { getCurrentSurveyor } from "../lib/currentUser";
import { getProfile, isReviewer } from "../lib/authProfile";
import { householdTitle, householdSubtitle, householdRiskLevel, memberFullName } from "../lib/types";
import { StatusPill, RiskDot } from "../components/StatusPill";
import { AppShell } from "../components/AppShell";
import { OnlineStatusPill } from "../components/OnlineStatusPill";
import { RoleBadge } from "../components/RoleBadge";
import { HouseIcon } from "../components/HouseIcon";
import { SegmentedControl } from "../components/ios/SegmentedControl";
import appLogo from "../assets/login-logo-framed.jpg";

type Filter = "all" | "pending_review" | "critical_red" | "unsynced";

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
  // submitted — not surveying households themselves. Both the household
  // list and "start new survey" FAB below are surveyor-only features now
  // (per explicit feedback: a reviewer account shouldn't carry the same
  // feature set as a surveyor one). A reviewer still lands on "/" (the
  // "หน้าแรก" tab stays in BottomNav/TabletSidebar for both roles — see
  // those files), but sees a pointer to the "ตรวจสอบ" queue instead of
  // their own (normally empty, since reviewers don't survey) household
  // list, and never sees the FAB.
  const reviewer = isReviewer(getProfile());
  const { resetDraft, setDraft, fontScale, bumpFont } = useDraftStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const households = useLiveQuery(() => db.households.orderBy("syncMeta.lastModifiedAt").reverse().toArray(), []) ?? [];
  const unsyncedCount = households.filter((h) => h.syncMeta.syncedAt === null).length;

  const filtered = households.filter((h) => {
    if (filter === "pending_review") return h.review.status === "pending_review" || h.review.status === "submitted";
    if (filter === "critical_red") return h.members.some((m) => m.riskLevel === "critical_red");
    if (filter === "unsynced") return h.syncMeta.syncedAt === null;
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
    resetDraft();
    const current = getCurrentSurveyor();
    if (current) {
      setDraft((h) => ({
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
      }));
    }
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
    const result = await trySyncPendingHouseholds();
    // Also pull: a household this device already pushed can have been
    // approved/rejected by a reviewer elsewhere since — without this, the
    // "รอ sync" badge never clears even though the push itself succeeded
    // and there's nothing actually still pending. See lib/db.ts.
    await pullHouseholdReviewUpdates();
    setSyncing(false);
    if (result.error) setSyncError(result.error);
  };

  useEffect(() => {
    runSync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "ทั้งหมด" },
    { value: "pending_review", label: "รอตรวจ" },
    { value: "critical_red", label: "เสี่ยงสูง" },
    { value: "unsynced", label: "ไม่ sync" },
  ];

  return (
    <AppShell active="home">
      <div className="flex-1 min-h-0 flex flex-col bg-ink-50">
        {/* Item 2: custom app bar (replaces the generic LargeTitleBar here) —
            a real logo, "Sukhothaicare" now small/secondary with the
            actual app purpose ("ระบบเก็บข้อมูลกลุ่มเปราะบาง") large, and the
            online pill / role badge / font control realigned into one row
            instead of being squeezed into LargeTitleBar's single trailing
            slot. */}
        <div className="flex-shrink-0 bg-white/90 backdrop-blur border-b border-ink-100 px-4 pt-3 pb-3 tablet:px-8">
          <div className="flex items-center justify-end gap-1.5 mb-2.5">
            <RoleBadge />
            <OnlineStatusPill />
            <div className="flex items-center gap-0.5 bg-ink-50 border border-ink-100 rounded-full px-1.5 py-1 flex-shrink-0">
              <button onClick={() => bumpFont(-0.1)} className="w-[18px] h-[18px] text-ink-500 text-[11px] font-bold">
                &minus;
              </button>
              <span className="text-[9px] text-ink-500 font-semibold px-0.5">A {Math.round(fontScale * 100)}%</span>
              <button onClick={() => bumpFont(0.1)} className="w-[18px] h-[18px] text-ink-500 text-xs font-bold">
                A+
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2.5 min-w-0">
            <img src={appLogo} alt="" className="w-10 h-10 rounded-xl object-cover flex-shrink-0 shadow-card" />
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold text-ink-400 tracking-wide truncate">Sukhothaicare</div>
              <div className="text-[19px] font-bold text-ink-900 tracking-tight truncate leading-tight">
                ระบบเก็บข้อมูลกลุ่มเปราะบาง
              </div>
            </div>
          </div>
        </div>

        {!reviewer && unsyncedCount > 0 && (
          <div className="flex-shrink-0 mx-4 mt-2.5 tablet:mx-8 bg-pending-bg border border-pending-text/20 rounded-xl px-2.5 py-2">
            <div className="flex items-center gap-2">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#92400E" strokeWidth="2.3" className="flex-shrink-0">
                <path d="M12 8v5M12 16.5h.01M10.3 3.9L2.8 17a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
              </svg>
              <span className="text-[11.5px] text-pending-text flex-1">
                มี {unsyncedCount} ครัวเรือนยังไม่ได้ sync ขึ้นระบบกลาง
              </span>
              <button
                onClick={runSync}
                disabled={syncing}
                className="flex-shrink-0 bg-pending-text text-white text-[11px] font-bold rounded-full px-3 py-1.5 disabled:opacity-60"
              >
                {syncing ? "กำลังซิงค์..." : "ซิงค์ตอนนี้"}
              </button>
            </div>
            {syncError && (
              <div className="text-[11px] text-danger mt-1.5">ซิงค์ไม่สำเร็จ: {syncError}</div>
            )}
          </div>
        )}

        {reviewer ? (
          // Reviewer home: no survey list, no FAB — just a pointer to the
          // approve queue, which is where this account's actual work
          // happens. (A reviewer account's own local household list is
          // normally empty anyway, since reviewing isn't surveying.)
          <div className="flex-1 min-h-0 flex items-center justify-center px-8">
            <div className="text-center max-w-xs">
              <div className="w-12 h-12 rounded-full bg-primary-tint flex items-center justify-center mx-auto mb-3">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
                  <path d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                </svg>
              </div>
              <div className="text-[13.5px] font-bold text-ink-900 mb-1">บัญชีนี้มีสิทธิ์ผู้ตรวจสอบ</div>
              <div className="text-[12px] text-ink-400 mb-4">
                ไปที่แท็บ "ตรวจสอบ" เพื่อดูรายการครัวเรือนที่รออนุมัติ
              </div>
              <button
                onClick={() => navigate("/approve")}
                className="bg-primary text-white rounded-xl px-4 py-2.5 text-[13px] font-bold"
              >
                ไปหน้าตรวจสอบ
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-shrink-0 px-4 py-2.5 tablet:px-8">
              <SegmentedControl options={FILTERS} value={filter} onChange={setFilter} />
            </div>

            {/* body: list (+ detail pane on tablet) */}
            <div className="flex-1 min-h-0 flex overflow-hidden">
              <div className={`flex-1 min-w-0 overflow-y-auto no-scrollbar px-4 pb-24 tablet:pb-6 tablet:px-8 tablet:flex-none tablet:w-[340px] tablet:border-r tablet:border-ink-100`}>
                {filtered.length === 0 && (
                  <div className="text-center text-[12.5px] text-ink-400 mt-10">
                    ยังไม่มีข้อมูลครัวเรือนในหมวดนี้
                  </div>
                )}
                <div className="flex flex-col gap-2.5">
                  {filtered.map((h) => (
                    <button
                      key={h.householdUuid}
                      onClick={() => {
                        setSelectedId(h.householdUuid);
                        // on mobile there's no detail pane, so go straight to the approve screen
                        if (window.innerWidth < 768) navigate(`/approve/${h.householdUuid}`);
                      }}
                      className={`w-full text-left bg-white rounded-xl px-3.5 py-3 shadow-card ${
                        selected?.householdUuid === h.householdUuid ? "border-[1.5px] border-primary" : "border border-transparent"
                      }`}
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
                        <StatusPill status={h.review.status} />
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
                      <StatusPill status={selected.review.status} />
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
                      onClick={() => navigate(`/approve/${selected.householdUuid}`)}
                      className="bg-primary text-white rounded-xl px-4 py-2.5 text-[13px] font-bold"
                    >
                      เปิดดูรายละเอียด / ตรวจสอบ
                    </button>
                  </div>
                ) : (
                  <div className="text-[12.5px] text-ink-400">เลือกครัวเรือนทางซ้ายเพื่อดูรายละเอียด</div>
                )}
              </div>
            </div>

            {/* FAB — surveyor only (see `reviewer` above) */}
            <button
              onClick={startNewSurvey}
              className="fixed bottom-20 right-5 tablet:bottom-8 tablet:right-8 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-lg"
              style={{ boxShadow: "0 6px 16px rgba(10,108,191,0.35)" }}
              aria-label="เริ่มสำรวจครัวเรือนใหม่"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </>
        )}
      </div>
    </AppShell>
  );
}
