import type { MoodCategory } from "@/types/household";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { CheckboxRow } from "@/components/form/CheckboxRow";
import { RadioCardGroup } from "@/components/form/RadioCardGroup";
import { MemberTabs } from "@/components/domain/MemberTabs";
import { useDraftStore } from "@/stores/draft";

const CATEGORIES: { value: MoodCategory; label: string }[] = [
	{ value: "normal", label: "ปกติ ไม่พบความเครียดผิดปกติ" },
	{ value: "high_stress", label: "เครียดสูง" },
	{ value: "depression_risk", label: "เข้าข่ายซึมเศร้า" },
	{ value: "suicide_risk", label: "มีความเสี่ยงทำร้ายตนเอง" },
	{ value: "burnout_unresponsive", label: "หมดไฟ/ไม่ตอบสนองต่อการพูดคุย" },
];

/**
 * Sensitive mental-health screening (PDPA special category): requires its own
 * explicit, separately-logged consent before any category can be recorded —
 * distinct from the general health-data consent on step 1, per the PDPA
 * requirement the user confirmed earlier.
 */
export default function MemberMoodStep() {
	const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
	const m = draft.members[activeMemberIndex];

	return (
		<WizardShell
			backTo="/survey/member/4/evac"
			extra={<MemberTabs />}
			nextLabel="ถัดไป: ผู้ดูแล"
			nextTo="/survey/caregivers"
			progress={{ current: 5, total: 5 }}
			subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 5/5`}
			title="การคัดกรองสุขภาพจิต"
		>
			<div className="rounded-xl border border-primary/20 bg-primary-tint p-3">
				<CheckboxRow
					checked={m.mood.consentGiven}
					label="ได้รับความยินยอมจากผู้เปราะบาง/ผู้ดูแล ในการประเมินและบันทึกข้อมูลสุขภาพจิตโดยเฉพาะ (PDPA)"
					onToggle={() =>
						updateActiveMember((x) => ({
							...x,
							mood: {
								...x.mood,
								consentGiven: !x.mood.consentGiven,
								assessedAt: !x.mood.consentGiven ? new Date().toISOString() : null,
							},
						}))
					}
				/>
			</div>

			{m.mood.consentGiven ? (
				<Section required title="ผลการสังเกต/คัดกรองเบื้องต้น">
					<RadioCardGroup
						options={CATEGORIES}
						value={m.mood.category}
						onChange={(v) =>
							updateActiveMember((x) => ({ ...x, mood: { ...x.mood, category: v } }))
						}
					/>
				</Section>
			) : (
				<div className="text-[0.75rem] text-ink-400 italic">
					จะสามารถบันทึกผลการประเมินสุขภาพจิตได้ หลังได้รับความยินยอมด้านบน
				</div>
			)}
		</WizardShell>
	);
}
