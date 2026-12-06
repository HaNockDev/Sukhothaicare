import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput } from "../../components/FormPrimitives";
import { RadioCardGroup } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";
import type { SurveyorRole } from "../../lib/types";

const ROLES: { value: SurveyorRole; label: string }[] = [
  { value: "asm_apr", label: "อสม. / อปพร." },
  { value: "registered_adm", label: "อสม. ที่ขึ้นทะเบียนแล้ว" },
  { value: "local_leader", label: "ผู้นำชุมชน" },
  { value: "student_cofacilitator", label: "นักศึกษา/ผู้ช่วยลงพื้นที่" },
  { value: "other", label: "อื่น ๆ" },
];

export default function Step1Surveyor() {
  const { draft, setDraft } = useDraftStore();
  const s = draft.surveyor;

  return (
    <WizardShell
      title="ข้อมูลผู้สำรวจ"
      subtitle="ขั้นตอน 1 จาก 5 &middot; ครัวเรือน"
      backTo="/"
      nextTo="/survey/pin"
      nextLabel="ถัดไป"
      progress={{ current: 1, total: 5 }}
      offlineNotice
    >
      <Section title="ชื่อ-นามสกุลผู้สำรวจ" required>
        <TextInput value={s.name} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, name: v } }))} placeholder="เช่น นางสมศรี ใจดี" />
      </Section>

      <Section title="ประเภทผู้สำรวจ" required>
        <RadioCardGroup
          options={ROLES}
          value={s.role}
          onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, role: v } }))}
        />
        {s.role === "other" && (
          <div className="mt-2">
            <TextInput
              value={s.roleOtherText}
              onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, roleOtherText: v } }))}
              placeholder="ระบุประเภทผู้สำรวจ"
            />
          </div>
        )}
      </Section>

      <Section title="ที่อยู่ผู้สำรวจ">
        <TextInput value={s.address} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, address: v } }))} placeholder="บ้านเลขที่ / หมู่ / ตำบล" />
      </Section>

      <div className="grid grid-cols-2 gap-3">
        <Section title="เบอร์โทรศัพท์" required>
          <TextInput value={s.phone} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, phone: v } }))} placeholder="08x-xxx-xxxx" />
        </Section>
        <Section title="LINE ID">
          <TextInput value={s.lineId} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, lineId: v } }))} placeholder="ถ้ามี" />
        </Section>
      </div>
    </WizardShell>
  );
}
