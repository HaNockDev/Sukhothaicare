import { useNavigate } from "react-router-dom";

import { WizardHeader } from "@/components/layout/WizardHeader";
import { useDraftStore } from "@/stores/draft";
import { saveHousehold, logChange } from "@/db/households";
import { syncAll } from "@/services/sync";
import { StatusPill, RiskDot } from "@/components/domain/StatusPill";
import { memberFullName, surveyorFullName, householdCaregiverNames } from "@/utils/household";
import { Button } from "@/components/ui/Button";

function ReviewRow({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex justify-between gap-3 border-b border-ink-50 py-1.5 last:border-0">
			<span className="shrink-0 text-[0.75rem] text-ink-400">{label}</span>
			<span className="text-right text-[0.78125rem] text-ink-900">{value || "—"}</span>
		</div>
	);
}

function Card({
	title,
	onEdit,
	children,
}: {
	title: string;
	onEdit: () => void;
	children: React.ReactNode;
}) {
	return (
		<div className="rounded-xl bg-white p-3.5 shadow-card">
			<div className="mb-1.5 flex items-center justify-between">
				<span className="text-[0.78125rem] font-bold text-ink-900">{title}</span>
				<button className="text-[0.71875rem] font-semibold text-primary" onClick={onEdit}>
					แก้ไข
				</button>
			</div>
			{children}
		</div>
	);
}

export default function Review() {
	const navigate = useNavigate();
	const { draft, resetDraft, setActiveMemberIndex } = useDraftStore();

	const submit = async () => {
		const h = { ...draft, review: { ...draft.review, status: "submitted" as const } };

		await saveHousehold(h);
		await logChange({
			householdUuid: h.householdUuid,
			memberId: null,
			fieldPath: "review.status",
			oldValue: "draft",
			newValue: "submitted",
			changedBy: surveyorFullName(h.surveyor) || "unknown_surveyor",
			source: "survey_app_offline",
		});
		resetDraft();
		void syncAll();
		navigate("/");
	};

	return (
		<div className="flex h-full flex-col bg-ink-50">
			<WizardHeader backTo="/survey/photo" subtitle="ขั้นสุดท้าย" title="ตรวจทานก่อนบันทึก" />
			<div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 tablet:px-8 tablet:py-6">
				<div className="flex flex-col gap-3 tablet:mx-auto tablet:max-w-xl">
					{/* ผู้สำรวจ info comes from the logged-in account (see Home.tsx's
              startNewSurvey) and is no longer edited per-household — "แก้ไข"
              opens the account's own edit form (/register), where a correction
              applies to every future survey too, then comes back here. */}
					<Card
						title="ผู้สำรวจ"
						onEdit={() =>
							navigate("/register", { state: { editFrom: "/survey/review" } })
						}
					>
						<ReviewRow label="ชื่อ" value={surveyorFullName(draft.surveyor)} />
						<ReviewRow label="เบอร์โทร" value={draft.surveyor.phone} />
					</Card>

					<Card title="ตำแหน่ง/ทางเข้า" onEdit={() => navigate("/survey/pin")}>
						<ReviewRow label="ที่อยู่" value={draft.addressText} />
						<ReviewRow label="ทางเข้า" value={draft.access.accessType ?? ""} />
						<ReviewRow label="จุดสังเกต" value={draft.access.landmark} />
					</Card>

					<Card title="ลักษณะบ้าน / ถุงยังชีพ" onEdit={() => navigate("/survey/house-type")}>
						<ReviewRow label="โครงสร้างบ้าน" value={draft.houseStructure ?? ""} />
						<ReviewRow label="Go-Bag" value={draft.goBagStatus ?? ""} />
					</Card>

					{draft.members.map((m, i) => (
						<Card
							key={m.memberId}
							title={`สมาชิกคนที่ ${i + 1}: ${memberFullName(m) || "(ไม่ระบุชื่อ)"}`}
							onEdit={() => {
								setActiveMemberIndex(i);
								navigate("/survey/member/1/info");
							}}
						>
							<div className="flex items-center gap-1.5 py-1">
								<RiskDot level={m.riskLevel} />
								<span className="text-[0.78125rem] text-ink-900">
									{m.riskLevel ?? "ยังไม่ระบุความเสี่ยง"}
								</span>
							</div>
							<ReviewRow label="สิทธิรักษา" value={m.insuranceType} />
							<ReviewRow
								label="ยินยอม PDPA"
								value={m.healthDataConsent ? "ยินยอมแล้ว" : "ยังไม่ยินยอม"}
							/>
						</Card>
					))}

					<Card title="ผู้ดูแลครัวเรือน" onEdit={() => navigate("/survey/caregivers")}>
						<ReviewRow label="ผู้ดูแล" value={householdCaregiverNames(draft)} />
					</Card>

					<div className="flex items-center justify-center gap-2 py-2 text-[0.71875rem] text-ink-400">
						<StatusPill status="draft" /> จะเปลี่ยนเป็น &quot;รอตรวจสอบ&quot; หลังกดบันทึก
						(ซิงก์ขึ้นระบบกลางให้อัตโนมัติ)
					</div>
				</div>
			</div>
			<div className="shrink-0 border-t border-ink-100 bg-white px-4 py-3 pb-5 tablet:px-8">
				<div className="tablet:mx-auto tablet:max-w-xl">
					<Button slotClassName="w-full" onClick={submit}>
						บันทึกข้อมูลครัวเรือนนี้
					</Button>
				</div>
			</div>
		</div>
	);
}
