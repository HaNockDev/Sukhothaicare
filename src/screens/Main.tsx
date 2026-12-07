import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "../lib/db";
import { useDraftStore } from "../lib/store";
import { emptyHousehold, memberFullName } from "../lib/types";
import { StatusPill, RiskDot } from "../components/StatusPill";
import { BottomNav } from "../components/BottomNav";
import { OnlineStatusPill } from "../components/OnlineStatusPill";

type Filter = "all" | "pending_review" | "critical_red" | "unsynced";

/**
 * Household list / home screen.
 *
 * Mobile: single scrolling list, FAB to start a new survey, bottom tab bar.
 * Tablet/iPad (>= 768px): classic master-detail — the list stays in a fixed
 * left column and the selected household's summary renders in a detail pane
 * on the right, the same split Mail/Notes/Settings use on iPad so the big
 * screen isn't just a stretched phone list.
 */
export default function Main() {
  const navigate = useNavigate();
  const { resetDraft, loadDraft, fontScale, bumpFont } = useDraftStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const households = useLiveQuery(() => db.households.orderBy("syncMeta.lastModifiedAt").reverse().toArray(), []) ?? [];
  const unsyncedCount = households.filter((h) => h.syncMeta.syncedAt === null).length;

  const filtered = households.filter((h) => {
    if (filter === "pending_review") return h.review.status === "pending_review" || h.review.status === "submitted";
    if (filter === "critical_red") return h.members.some((m) => m.riskLevel === "critical_red");
    if (filter === "unsynced") return h.syncMeta.syncedAt === null;
    return true;
  });

  const selected = filtered.find((h) => h.householdUuid === selectedId) ?? filtered[0] ?? null;

  const startNewSurvey = () => {
    resetDraft();
    navigate("/survey/surveyor");
  };

  const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "ทั้งหมด" },
    { value: "pending_review", label: "รอตรวจสอบ" },
    { value: "critical_red", label: "เสี่ยงสูง (แดง)" },
    { value: "unsynced", label: "ยังไม่ sync" },
  ];

  return (
    <div className="h-full flex flex-col bg-ink-50">
      {/* top bar */}
      {/*
        Two rows instead of one: with zoom-based font scaling (see App.tsx),
        content renders up to ~1.6x its CSS size, which can push a single
        wide row (logo + title + status pill + font control) past the real
        viewport on narrow phones — and clipping that overflow (see
        styles/index.css) would cut the A+ button off-screen entirely.
        Stacking the status/font controls onto their own row means each
        row only has to fit on its own, which they comfortably do even
        scaled up, regardless of phone width.
      */}
      <div className="flex-shrink-0 bg-white border-b border-ink-100 px-4 pt-3 tablet:px-8 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-brand flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-ink-900 truncate">SukhothaiCare</div>
          <div className="text-[11px] text-ink-400 truncate">สำรวจกลุ่มเปราะบาง &middot; อสม.</div>
        </div>
      </div>
      <div className="flex-shrink-0 bg-white border-b border-ink-100 px-4 pb-2.5 pt-2 tablet:px-8 flex items-center justify-end gap-2">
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

      {unsyncedCount > 0 && (
        <div className="flex-shrink-0 mx-4 mt-2.5 tablet:mx-8 bg-pending-bg border border-pending-text/20 rounded-xl px-2.5 py-2 flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#92400E" strokeWidth="2.3">
            <path d="M12 8v5M12 16.5h.01M10.3 3.9L2.8 17a2 2 0 001.7 3h15a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z" />
          </svg>
          <span className="text-[11.5px] text-pending-text">
            มี {unsyncedCount} ครัวเรือนยังไม่ได้ sync ขึ้นระบบกลาง &middot; จะส่งอัตโนมัติเมื่อมีสัญญาณ
          </span>
        </div>
      )}

      <div className="flex-shrink-0 flex gap-2 px-4 py-2.5 overflow-x-auto no-scrollbar tablet:px-8">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`flex-shrink-0 text-[12px] font-semibold rounded-full px-3 py-1.5 ${
              filter === f.value ? "bg-primary text-white" : "bg-white text-ink-700 border border-ink-200"
            }`}
          >
            {f.label}
          </button>
        ))}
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
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <RiskDot level={h.members[0]?.riskLevel ?? null} />
                      <span className="text-[13px] font-bold text-ink-900 truncate">
                        {h.members[0] ? memberFullName(h.members[0]) || "(ยังไม่ระบุชื่อ)" : "(ยังไม่ระบุชื่อ)"}
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-400 mt-0.5 truncate">
                      {h.addressText || "ยังไม่ระบุที่อยู่"} &middot; {h.members.length} คนในครัวเรือน
                    </div>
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
                <RiskDot level={selected.members[0]?.riskLevel ?? null} />
                <h2 className="text-lg font-bold text-ink-900">{selected.members[0] ? memberFullName(selected.members[0]) || "(ยังไม่ระบุชื่อ)" : "(ยังไม่ระบุชื่อ)"}</h2>
                <StatusPill status={selected.review.status} />
              </div>
              <div className="text-[13px] text-ink-500 mb-4">{selected.addressText}</div>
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

      {/* FAB */}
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

      <BottomNav active="home" />
    </div>
  );
}
