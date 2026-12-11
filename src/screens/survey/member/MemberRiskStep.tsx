import type { RiskLevel } from "@/types/household";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { CheckboxRow } from "@/components/form/CheckboxRow";
import { MemberTabs } from "@/components/domain/MemberTabs";
import { useDraftStore } from "@/stores/draft";

const LEVELS: { value: RiskLevel; label: string; dot: string; desc: string }[] = [
	{
		value: "critical_red",
		label: "สีแดง · เสี่ยงวิกฤต",
		dot: "bg-danger",
		desc: "ช่วยเหลือตัวเองไม่ได้เลย ต้องอพยพก่อนลำดับแรก",
	},
	{
		value: "high_yellow",
		label: "สีเหลือง · เสี่ยงสูง",
		dot: "bg-riskHigh",
		desc: "ช่วยเหลือตัวเองได้บางส่วน ต้องมีผู้ช่วยตอนอพยพ",
	},
	{
		value: "low_white",
		label: "สีขาว · เสี่ยงต่ำ",
		dot: "bg-white border border-ink-200",
		desc: "ช่วยเหลือตัวเองได้ ติดตามตามปกติ",
	},
];

const CRITERIA_BY_LEVEL: Record<RiskLevel, string[]> = {
	critical_red: [
		"ผู้ป่วยติดเตียง",
		"พิการรุนแรง/ช่วยเหลือตัวเองไม่ได้",
		"ใช้เครื่องช่วยหายใจ/อุปกรณ์การแพทย์ต่อเนื่อง",
	],
	high_yellow: ["ผู้สูงอายุ 60 ปีขึ้นไปที่อยู่คนเดียว", "พิการบางส่วน", "หญิงตั้งครรภ์", "โรคเรื้อรังที่ต้องกินยาต่อเนื่อง"],
	low_white: ["ผู้สูงอายุที่ยังช่วยเหลือตัวเองได้", "เด็กเล็กที่มีผู้ปกครองดูแล"],
};

export default function MemberRiskStep() {
	const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
	const m = draft.members[activeMemberIndex];
	const criteriaOptions = m.riskLevel ? CRITERIA_BY_LEVEL[m.riskLevel] : [];

	const toggleCriterion = (c: string) =>
		updateActiveMember((x) => ({
			...x,
			riskCriteria: x.riskCriteria.includes(c)
				? x.riskCriteria.filter((v) => v !== c)
				: [...x.riskCriteria, c],
		}));

	return (
		<WizardShell
			backTo="/survey/member/2/medical"
			extra={<MemberTabs />}
			nextLabel="ถัดไป"
			nextTo="/survey/member/4/evac"
			progress={{ current: 3, total: 5 }}
			subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 3/5`}
			title="ระดับความเสี่ยง"
		>
			<Section required title="ระดับความเสี่ยง">
				<div className="flex flex-col gap-2">
					{LEVELS.map((l) => {
						const sel = m.riskLevel === l.value;

						return (
							<button
								key={l.value}
								className={`flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-left ${
									sel
										? "border-[1.5px] border-primary bg-primary-tint"
										: "border-[1.5px] border-ink-100 bg-white"
								}`}
								onClick={() =>
									updateActiveMember((x) => ({
										...x,
										riskLevel: l.value,
										riskCriteria: [],
									}))
								}
							>
								<span className={`mt-0.5 h-3 w-3 shrink-0 rounded-full ${l.dot}`} />
								<div>
									<div className="text-[0.8125rem] font-bold text-ink-900">
										{l.label}
									</div>
									<div className="mt-0.5 text-[0.6875rem] text-ink-400">
										{l.desc}
									</div>
								</div>
							</button>
						);
					})}
				</div>
			</Section>

			{m.riskLevel && (
				<Section hint="เลือกได้มากกว่า 1 ข้อ" title="เข้าข่ายเกณฑ์ใดบ้าง">
					<div className="flex flex-col gap-2">
						{criteriaOptions.map((c) => (
							<CheckboxRow
								key={c}
								checked={m.riskCriteria.includes(c)}
								label={c}
								onToggle={() => toggleCriterion(c)}
							/>
						))}
						<CheckboxRow
							checked={m.riskCriteria.some((c) => c.startsWith("อื่น ๆ:"))}
							label="อื่น ๆ"
							note="โปรดระบุ"
							noteValue={
								m.riskCriteria
									.find((c) => c.startsWith("อื่น ๆ:"))
									?.replace("อื่น ๆ:", "") ?? ""
							}
							onNoteChange={(v) =>
								updateActiveMember((x) => ({
									...x,
									riskCriteria: [
										...x.riskCriteria.filter((c) => !c.startsWith("อื่น ๆ:")),
										`อื่น ๆ:${v}`,
									],
								}))
							}
							onToggle={() =>
								updateActiveMember((x) => ({
									...x,
									riskCriteria: x.riskCriteria.some((c) => c.startsWith("อื่น ๆ:"))
										? x.riskCriteria.filter((c) => !c.startsWith("อื่น ๆ:"))
										: [...x.riskCriteria, "อื่น ๆ:"],
								}))
							}
						/>
					</div>
				</Section>
			)}
		</WizardShell>
	);
}
