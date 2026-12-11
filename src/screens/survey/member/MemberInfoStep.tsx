import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { TextInput } from "@/components/form/TextInput";
import { AutocompleteInput } from "@/components/form/AutocompleteInput";
import { CheckboxRow } from "@/components/form/CheckboxRow";
import { MemberTabs } from "@/components/domain/MemberTabs";
import { useDraftStore } from "@/stores/draft";
import { PERSON_PREFIXES } from "@/data/personPrefixes";

export default function MemberInfoStep() {
	const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
	const m = draft.members[activeMemberIndex];

	return (
		<WizardShell
			backTo="/survey/go-bag"
			extra={<MemberTabs />}
			nextLabel="ถัดไป"
			nextTo="/survey/member/2/medical"
			progress={{ current: 1, total: 5 }}
			subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 1/5`}
			title="ข้อมูลผู้เปราะบาง"
		>
			<Section hint="พิมพ์เพื่อค้นหา หรือระบุชื่ออื่นเองได้" title="คำนำหน้าชื่อ">
				<AutocompleteInput
					options={PERSON_PREFIXES}
					placeholder="เช่น นาย, นาง, เด็กชาย"
					value={m.prefix}
					onChange={(v) => updateActiveMember((x) => ({ ...x, prefix: v }))}
				/>
			</Section>

			{/* Item 6: first/last name stored separately instead of one free-text name field */}
			<div className="grid grid-cols-2 gap-3">
				<Section required title="ชื่อ">
					<TextInput
						placeholder="ชื่อ"
						value={m.firstName}
						onChange={(v) => updateActiveMember((x) => ({ ...x, firstName: v }))}
					/>
				</Section>
				<Section required title="นามสกุล">
					<TextInput
						placeholder="นามสกุล"
						value={m.lastName}
						onChange={(v) => updateActiveMember((x) => ({ ...x, lastName: v }))}
					/>
				</Section>
			</div>

			{/* "ผู้ดูแล" (caregiver) used to be typed here per member — it's now a
          household-level choice made once everyone's entered (see
          CaregiversStep.tsx, after the member steps), since a caregiver is
          usually one of the people already listed in this same household. */}
			<Section hint="เบอร์โทร หรือ LINE ID (ถ้ามี)" title="ช่องทางติดต่อผู้เปราะบางเอง">
				<TextInput
					value={m.memberContact}
					onChange={(v) => updateActiveMember((x) => ({ ...x, memberContact: v }))}
				/>
			</Section>

			<div className="rounded-xl border border-primary/20 bg-primary-tint p-3">
				<CheckboxRow
					checked={m.healthDataConsent}
					label="ได้รับความยินยอม (PDPA) ในการเก็บข้อมูลสุขภาพ/สภาพจิตใจของผู้เปราะบางรายนี้แล้ว"
					onToggle={() =>
						updateActiveMember((x) => ({
							...x,
							healthDataConsent: !x.healthDataConsent,
						}))
					}
				/>
			</div>
		</WizardShell>
	);
}
