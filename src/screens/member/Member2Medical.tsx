import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput, PillGroup } from "../../components/FormPrimitives";
import { MemberTabs } from "../../components/MemberTabs";
import { useDraftStore } from "../../lib/store";

const INSURANCE = [
  { value: "gold_card", label: "บัตรทอง (UC)" },
  { value: "social_security", label: "ประกันสังคม" },
  { value: "civil_servant", label: "ข้าราชการ" },
  { value: "private", label: "ประกันเอกชน" },
  { value: "none", label: "ไม่มี" },
] as const;

export default function Member2Medical() {
  const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
  const m = draft.members[activeMemberIndex];

  return (
    <WizardShell
      title="ข้อมูลสุขภาพ/สิทธิรักษา"
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} &middot; ขั้นตอน 2/5`}
      backTo="/survey/member/1/info"
      nextTo="/survey/member/3/risk"
      nextLabel="ถัดไป"
      progress={{ current: 2, total: 5 }}
      extra={<MemberTabs />}
    >
      <Section title="โรงพยาบาลที่รักษาประจำ">
        <TextInput value={m.hospitalName} onChange={(v) => updateActiveMember((x) => ({ ...x, hospitalName: v }))} placeholder="ชื่อโรงพยาบาล" />
      </Section>

      <Section title="สิทธิการรักษา" required>
        <PillGroup options={INSURANCE as any} value={m.insuranceType as any} onChange={(v) => updateActiveMember((x) => ({ ...x, insuranceType: v }))} />
      </Section>
    </WizardShell>
  );
}
