import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";
import { db } from "../../lib/db";
import { StatusPill, RiskDot } from "../../components/StatusPill";
import { AppShell } from "../../components/AppShell";
import { LargeTitleBar } from "../../components/ios/LargeTitleBar";
import { InsetList, InsetListRow } from "../../components/ios/InsetList";
import { HouseIcon } from "../../components/HouseIcon";
import { householdTitle, householdSubtitle, householdRiskLevel } from "../../lib/types";

/**
 * สสจ. review queue, styled as an iOS inset-grouped list (chevron-right per
 * row, like Settings/Mail) rather than a stack of separate cards.
 * Mobile: full-width list, tap a row to open ApproveDetail.
 * Tablet/iPad: AppShell's sidebar replaces the bottom tab bar; this screen
 * keeps its own list centered with reading-width margins rather than
 * stretching full-bleed across the iPad.
 */
export default function ApproveList() {
  const navigate = useNavigate();
  const households = useLiveQuery(
    () => db.households.where("review.status").anyOf("submitted", "pending_review").toArray(),
    []
  ) ?? [];

  return (
    <AppShell active="approve">
      <div className="flex-1 min-h-0 flex flex-col bg-ink-50">
        <LargeTitleBar title="ตรวจสอบ" subtitle={`${households.length} ครัวเรือนรอดำเนินการ`} />
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 tablet:px-8 tablet:max-w-2xl tablet:mx-auto tablet:w-full">
          {households.length === 0 ? (
            <div className="text-center text-[12.5px] text-ink-400 mt-10">ไม่มีรายการรอตรวจสอบ</div>
          ) : (
            <InsetList>
              {households.map((h, i) => (
                <InsetListRow
                  key={h.householdUuid}
                  onClick={() => navigate(`/approve/${h.householdUuid}`)}
                  last={i === households.length - 1}
                  chevron
                  leading={
                    <div className="flex items-center gap-1.5">
                      <HouseIcon className="w-4 h-4 text-primary flex-shrink-0" />
                      <RiskDot level={householdRiskLevel(h)} />
                    </div>
                  }
                  title={householdTitle(h)}
                  subtitle={householdSubtitle(h)}
                  trailing={<StatusPill status={h.review.status} unsynced={h.syncMeta.syncedAt === null} />}
                />
              ))}
            </InsetList>
          )}
        </div>
      </div>
    </AppShell>
  );
}
