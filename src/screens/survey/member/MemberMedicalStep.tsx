import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { AutocompleteInput } from "@/components/form/AutocompleteInput";
import { RadioCardGroup } from "@/components/form/RadioCardGroup";
import { MemberTabs } from "@/components/domain/MemberTabs";
import { useDraftStore } from "@/stores/draft";
import { SUKHOTHAI_AREA_HOSPITALS } from "@/data/hospitals";

const INSURANCE = [
	{ value: "gold_card", label: "บัตรทอง (UC)" },
	{ value: "social_security", label: "ประกันสังคม" },
	{ value: "civil_servant", label: "ข้าราชการ" },
	{ value: "private", label: "ประกันเอกชน" },
	{ value: "none", label: "ไม่มี" },
] as const;

export default function MemberMedicalStep() {
	const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
	const m = draft.members[activeMemberIndex];

	return (
		<WizardShell
			backTo="/survey/member/1/info"
			extra={<MemberTabs />}
			nextLabel="ถัดไป"
			nextTo="/survey/member/3/risk"
			progress={{ current: 2, total: 5 }}
			subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 2/5`}
			title="ข้อมูลสุขภาพ/สิทธิรักษา"
		>
			<Section hint="พิมพ์เพื่อค้นหา หรือระบุชื่ออื่นเองได้" title="โรงพยาบาลที่รักษาประจำ">
				<AutocompleteInput
					options={SUKHOTHAI_AREA_HOSPITALS}
					placeholder="ชื่อโรงพยาบาล"
					value={m.hospitalName}
					onChange={(v) => updateActiveMember((x) => ({ ...x, hospitalName: v }))}
				/>
			</Section>

			{/* Item 6: matches the "สถานะถุงยังชีพ" widget style (GoBagStep.tsx)
          instead of PillGroup's chips — full-width rows with a radio
          circle, easier to scan and tap than a wrap of small chips when
          there are 5 options. */}
			<Section required title="สิทธิการรักษา">
				<RadioCardGroup
					options={INSURANCE as any}
					value={m.insuranceType as any}
					onChange={(v) => updateActiveMember((x) => ({ ...x, insuranceType: v }))}
				/>
			</Section>
		</WizardShell>
	);
}
