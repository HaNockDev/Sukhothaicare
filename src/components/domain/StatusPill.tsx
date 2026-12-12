import { CloudOff } from "lucide-react";

import { Pill } from "@/components/ui/Pill";

// Item 7 fix: "submitted" used to be labeled "รอ sync" ("waiting to
// sync"), which conflates two unrelated things — syncMeta.syncedAt (did
// this record actually reach the server yet?) and review.status (has a
// reviewer signed off on it?). A household syncs successfully (online,
// no errors) and then sits in review for days before a reviewer gets to
// it — "submitted" is purely a review-workflow state, identical in
// practice to "pending_review" (both just mean "not yet decided"), so a
// surveyor watching the badge never change away from "รอ sync" read it
// as a stuck/broken sync, when the actual sync had long since succeeded.
// Relabeled to match pending_review's wording, and the real per-record
// sync state now has its own small indicator (see `unsynced` below)
// instead of being implied by this label at all.
const MAP: Record<string, { tone: "neutral" | "warning" | "success" | "danger"; label: string }> = {
	draft: { tone: "neutral", label: "ฉบับร่าง" },
	submitted: { tone: "warning", label: "รอตรวจสอบ" },
	pending_review: { tone: "warning", label: "รอตรวจสอบ" },
	pending_approval: { tone: "warning", label: "รออนุมัติ" },
	approved: { tone: "success", label: "อนุมัติแล้ว" },
	rejected: { tone: "danger", label: "ตีกลับ" },
};

export function StatusPill({ status, unsynced }: { status: string; unsynced?: boolean }) {
	const s = MAP[status] ?? MAP.draft;

	return (
		<span className="inline-flex items-center gap-1">
			<Pill dot={false} tone={s.tone}>
				{s.label}
			</Pill>
			{/* The actual, truthful "has this reached the server yet" signal —
          separate from the review-status pill above on purpose (see the
          comment on MAP.submitted). */}
			{unsynced && (
				<span
					className="inline-flex items-center gap-0.5 text-[0.59375rem] font-semibold text-ink-400"
					title="ยังไม่ได้ sync ขึ้นระบบกลาง"
				>
					<CloudOff size={10} strokeWidth={2.5} />
					ไม่ sync
				</span>
			)}
		</span>
	);
}

export function RiskDot({ level }: { level: string | null }) {
	if (level === "critical_red")
		return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-danger" />;
	if (level === "high_yellow")
		return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-riskHigh" />;

	return (
		<span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-ink-200 bg-white" />
	);
}
