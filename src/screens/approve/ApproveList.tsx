import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "../../lib/db";
import { StatusPill, RiskDot } from "../../components/StatusPill";
import { BottomNav } from "../../components/BottomNav";
import { memberFullName } from "../../lib/types";

/**
 * สสจ. review queue. Mobile: full-width list, tap a row to open ApproveDetail.
 * Tablet/iPad: same master-detail pattern as Main — list stays docked left,
 * and tapping a row still pushes to ApproveDetail (approval needs the full
 * width for the per-section layout), rather than splitting further.
 */
export default function ApproveList() {
  const navigate = useNavigate();
  const households = useLiveQuery(
    () => db.households.where("review.status").anyOf("submitted", "pending_review").toArray(),
    []
  ) ?? [];

  return (
    <div className="h-full flex flex-col bg-ink-50">
      <div className="flex-shrink-0 bg-white border-b border-ink-100 px-4 py-3 tablet:px-8">
        <div className="text-sm font-bold text-ink-900">คิวตรวจสอบและอนุมัติ</div>
        <div className="text-[11px] text-ink-400">{households.length} ครัวเรือนรอดำเนินการ</div>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 tablet:px-8 tablet:max-w-2xl tablet:mx-auto tablet:w-full">
        <div className="flex flex-col gap-2.5">
          {households.length === 0 && (
            <div className="text-center text-[12.5px] text-ink-400 mt-10">ไม่มีรายการรอตรวจสอบ</div>
          )}
          {households.map((h) => (
            <button
              key={h.householdUuid}
              onClick={() => navigate(`/approve/${h.householdUuid}`)}
              className="w-full text-left bg-white rounded-xl px-3.5 py-3 shadow-card flex items-center gap-2.5"
            >
              <RiskDot level={h.members[0]?.riskLevel ?? null} />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold text-ink-900 truncate">
                  {h.members[0] ? memberFullName(h.members[0]) || "(ไม่ระบุชื่อ)" : "(ไม่ระบุชื่อ)"}
                </div>
                <div className="text-[11px] text-ink-400 truncate">{h.addressText || "ไม่ระบุที่อยู่"}</div>
              </div>
              <StatusPill status={h.review.status} />
            </button>
          ))}
        </div>
      </div>

      <BottomNav active="approve" />
    </div>
  );
}
