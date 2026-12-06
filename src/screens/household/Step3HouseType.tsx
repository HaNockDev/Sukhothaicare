import { WizardShell } from "../../components/WizardShell";
import { Section, RadioCardGroup } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";
import type { HouseStructure } from "../../lib/types";

const TYPES: { value: HouseStructure; label: string }[] = [
  { value: "single_story_ground", label: "บ้านชั้นเดียว พื้นติดดิน" },
  { value: "two_story", label: "บ้าน 2 ชั้น" },
  { value: "stilt_house", label: "บ้านใต้ถุนสูง / เรือนยกพื้น" },
];

export default function Step3HouseType() {
  const { draft, setDraft } = useDraftStore();

  return (
    <WizardShell
      title="ลักษณะบ้าน"
      subtitle="ขั้นตอน 3 จาก 5 &middot; ครัวเรือน"
      backTo="/survey/pin"
      nextTo="/survey/go-bag"
      nextLabel="ถัดไป"
      progress={{ current: 3, total: 5 }}
    >
      <Section title="ลักษณะโครงสร้างบ้าน" required hint="มีผลต่อความเสี่ยงเมื่อเกิดน้ำท่วม">
        <RadioCardGroup
          options={TYPES}
          value={draft.houseStructure}
          onChange={(v) => setDraft((h) => ({ ...h, houseStructure: v }))}
        />
      </Section>
    </WizardShell>
  );
}
