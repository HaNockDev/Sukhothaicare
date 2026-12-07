const MAP: Record<string, { bg: string; text: string; label: string }> = {
  draft: { bg: "bg-ink-100", text: "text-ink-500", label: "ฉบับร่าง" },
  submitted: { bg: "bg-pending-bg", text: "text-pending-text", label: "รอ sync" },
  pending_review: { bg: "bg-pending-bg", text: "text-pending-text", label: "รอตรวจสอบ" },
  pending_approval: { bg: "bg-pending-bg", text: "text-pending-text", label: "รออนุมัติ" },
  approved: { bg: "bg-success-bg", text: "text-success", label: "อนุมัติแล้ว" },
  rejected: { bg: "bg-danger-bg", text: "text-danger", label: "ตีกลับ" },
};

export function StatusPill({ status }: { status: string }) {
  const s = MAP[status] ?? MAP.draft;
  return (
    <span className={`inline-block text-[10.5px] font-bold rounded-full px-2 py-0.5 ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  );
}

export function RiskDot({ level }: { level: string | null }) {
  if (level === "critical_red") return <span className="w-2.5 h-2.5 rounded-full bg-danger inline-block" />;
  if (level === "high_yellow") return <span className="w-2.5 h-2.5 rounded-full bg-riskHigh inline-block" />;
  return <span className="w-2.5 h-2.5 rounded-full bg-white border border-ink-200 inline-block" />;
}
