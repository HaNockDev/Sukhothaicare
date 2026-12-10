import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput, AutocompleteInput, CheckboxRow } from "../../components/FormPrimitives";
import { MemberTabs } from "../../components/MemberTabs";
import { useDraftStore } from "../../lib/store";
import { PERSON_PREFIXES } from "../../data/personPrefixes";

export default function Member1Info() {
  const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
  const m = draft.members[activeMemberIndex];

  return (
    <WizardShell
      title="ข้อมูลผู้เปราะบาง"
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 1/5`}
      backTo="/survey/go-bag"
      nextTo="/survey/member/2/medical"
      nextLabel="ถัดไป"
      progress={{ current: 1, total: 5 }}
      extra={<MemberTabs />}
    >
      <Section title="คำนำหน้าชื่อ" hint="พิมพ์เพื่อค้นหา หรือระบุชื่ออื่นเองได้">
        <AutocompleteInput
          value={m.prefix}
          onChange={(v) => updateActiveMember((x) => ({ ...x, prefix: v }))}
          options={PERSON_PREFIXES}
          placeholder="เช่น นาย, นาง, เด็กชาย"
        />
      </Section>

      {/* Item 6: first/last name stored separately instead of one free-text name field */}
      <div className="grid grid-cols-2 gap-3">
        <Section title="ชื่อ" required>
          <TextInput value={m.firstName} onChange={(v) => updateActiveMember((x) => ({ ...x, firstName: v }))} placeholder="ชื่อ" />
        </Section>
        <Section title="นามสกุล" required>
          <TextInput value={m.lastName} onChange={(v) => updateActiveMember((x) => ({ ...x, lastName: v }))} placeholder="นามสกุล" />
        </Section>
      </div>

      {/* "ผู้ดูแล" (caregiver) used to be typed here per member — it's now a
          household-level choice made once everyone's entered (see
          StepCaregivers.tsx, after the member steps), since a caregiver is
          usually one of the people already listed in this same household. */}
      <Section title="ช่องทางติดต่อผู้เปราะบางเอง" hint="เบอร์โทร หรือ LINE ID (ถ้ามี)">
        <TextInput value={m.memberContact} onChange={(v) => updateActiveMember((x) => ({ ...x, memberContact: v }))} />
      </Section>

      <div className="bg-primary-tint border border-primary/20 rounded-xl p-3">
        <CheckboxRow
          label="ได้รับความยินยอม (PDPA) ในการเก็บข้อมูลสุขภาพ/สภาพจิตใจของผู้เปราะบางรายนี้แล้ว"
          checked={m.healthDataConsent}
          onToggle={() => updateActiveMember((x) => ({ ...x, healthDataConsent: !x.healthDataConsent }))}
        />
      </div>
    </WizardShell>
  );
}
