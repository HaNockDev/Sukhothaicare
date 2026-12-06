import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput, CheckboxRow } from "../../components/FormPrimitives";
import { MemberTabs } from "../../components/MemberTabs";
import { useDraftStore } from "../../lib/store";

export default function Member1Info() {
  const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
  const m = draft.members[activeMemberIndex];

  return (
    <WizardShell
      title="ข้อมูลผู้เปราะบาง"
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} &middot; ขั้นตอน 1/5`}
      backTo="/survey/go-bag"
      nextTo="/survey/member/2/medical"
      nextLabel="ถัดไป"
      progress={{ current: 1, total: 5 }}
      extra={<MemberTabs />}
    >
      <Section title="ชื่อ-นามสกุลผู้เปราะบาง" required>
        <TextInput value={m.name} onChange={(v) => updateActiveMember((x) => ({ ...x, name: v }))} placeholder="ชื่อ-นามสกุล" />
      </Section>

      <div className="grid grid-cols-2 gap-3">
        <Section title="ชื่อผู้ดูแล">
          <TextInput value={m.caregiverName} onChange={(v) => updateActiveMember((x) => ({ ...x, caregiverName: v }))} />
        </Section>
        <Section title="เบอร์โทรผู้ดูแล">
          <TextInput value={m.caregiverPhone} onChange={(v) => updateActiveMember((x) => ({ ...x, caregiverPhone: v }))} placeholder="08x-xxx-xxxx" />
        </Section>
      </div>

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
