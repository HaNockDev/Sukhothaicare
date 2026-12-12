import { useLiveQuery } from "dexie-react-hooks";
import { useNavigate } from "react-router-dom";

import { db } from "@/db/schema";
import { StatusPill, RiskDot } from "@/components/domain/StatusPill";
import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { InsetList, InsetListRow } from "@/components/ui";
import { HouseIcon } from "@/components/domain/HouseIcon";
import { householdTitle, householdSubtitle, householdRiskLevel } from "@/utils/household";

/**
 * สสจ. review queue, styled as an iOS inset-grouped list (chevron-right per
 * row, like Settings/Mail) rather than a stack of separate cards.
 * Mobile: full-width list, tap a row to open HouseholdDetail.
 * Tablet/iPad: AppShell's sidebar replaces the bottom tab bar; this screen
 * keeps its own list centered with reading-width margins rather than
 * stretching full-bleed across the iPad.
 */
export default function ApproveList() {
	const navigate = useNavigate();
	const households =
		useLiveQuery(
			() =>
				db.households.where("review.status").anyOf("submitted", "pending_review").toArray(),
			[]
		) ?? [];

	return (
		<AppShell active="approve">
			<div className="flex min-h-0 flex-1 flex-col bg-ink-50">
				<PageHeader subtitle={`${households.length} ครัวเรือนรอดำเนินการ`} title="ตรวจสอบ" />
				<div className="flex-1 overflow-y-auto px-4 pt-3 pb-[calc(var(--shell-bottom)+0.75rem)] tablet:mx-auto tablet:w-full tablet:max-w-2xl tablet:px-8">
					{households.length === 0 ? (
						<div className="mt-10 text-center text-[0.78125rem] text-ink-400">
							ไม่มีรายการรอตรวจสอบ
						</div>
					) : (
						<InsetList>
							{households.map((h, i) => (
								<InsetListRow
									key={h.householdUuid}
									chevron
									last={i === households.length - 1}
									leading={
										<div className="flex items-center gap-1.5">
											<HouseIcon className="h-4 w-4 shrink-0 text-primary" />
											<RiskDot level={householdRiskLevel(h)} />
										</div>
									}
									subtitle={householdSubtitle(h)}
									title={householdTitle(h)}
									trailing={
										<StatusPill
											status={h.review.status}
											unsynced={h.syncMeta.syncedAt === null}
										/>
									}
									onClick={() => navigate(`/approve/${h.householdUuid}`)}
								/>
							))}
						</InsetList>
					)}
				</div>
			</div>
		</AppShell>
	);
}
