import { WizardShell } from "../../components/WizardShell";
import { Section, RadioCardGroup } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";
import type { GoBagStatus } from "../../lib/types";

const STATUSES: { value: GoBagStatus; label: string }[] = [
  { value: "ready", label: "มีถุงยังชีพพร้อมอพยพแล้ว" },
  { value: "incomplete", label: "มีแต่ไม่ครบ / ต้องเตรียมเพิ่ม" },
  { value: "none_urgent", label: "ยังไม่มี (ต้องเร่งจัดเตรียม)" },
];

export default function Step4GoBag() {
  const { draft, setDraft } = useDraftStore();

  return (
    <WizardShell
      title="ถุงยังชีพฉุกเฉิน"
      subtitle="ขั้นตอน 3 จาก 5 · ครัวเรือน"
      backTo="/survey/house-type"
      nextTo="/survey/member/1/info"
      nextLabel="ถัดไป: ข้อมูลสมาชิก"
      progress={{ current: 3, total: 5 }}
    >
      <Section title="สถานะถุงยังชีพ (Go-Bag)" required>
        <RadioCardGroup
          options={STATUSES}
          value={draft.goBagStatus}
          onChange={(v) => setDraft((h) => ({ ...h, goBagStatus: v }))}
        />
      </Section>
    </WizardShell>
  );
}
