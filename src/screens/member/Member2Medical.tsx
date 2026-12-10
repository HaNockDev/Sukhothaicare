import { WizardShell } from "../../components/WizardShell";
import { Section, AutocompleteInput, RadioCardGroup } from "../../components/FormPrimitives";
import { MemberTabs } from "../../components/MemberTabs";
import { useDraftStore } from "../../lib/store";
import { SUKHOTHAI_AREA_HOSPITALS } from "../../data/hospitals";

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
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 2/5`}
      backTo="/survey/member/1/info"
      nextTo="/survey/member/3/risk"
      nextLabel="ถัดไป"
      progress={{ current: 2, total: 5 }}
      extra={<MemberTabs />}
    >
      <Section title="โรงพยาบาลที่รักษาประจำ" hint="พิมพ์เพื่อค้นหา หรือระบุชื่ออื่นเองได้">
        <AutocompleteInput
          value={m.hospitalName}
          onChange={(v) => updateActiveMember((x) => ({ ...x, hospitalName: v }))}
          options={SUKHOTHAI_AREA_HOSPITALS}
          placeholder="ชื่อโรงพยาบาล"
        />
      </Section>

      {/* Item 6: matches the "สถานะถุงยังชีพ" widget style (Step4GoBag.tsx)
          instead of PillGroup's chips — full-width rows with a radio
          circle, easier to scan and tap than a wrap of small chips when
          there are 5 options. */}
      <Section title="สิทธิการรักษา" required>
        <RadioCardGroup options={INSURANCE as any} value={m.insuranceType as any} onChange={(v) => updateActiveMember((x) => ({ ...x, insuranceType: v }))} />
      </Section>
    </WizardShell>
  );
}
