import { WizardShell } from "@/components/WizardShell";
import { Section, CheckboxRow } from "@/components/FormPrimitives";
import { MemberTabs } from "@/components/MemberTabs";
import { useDraftStore } from "@/lib/store";

const EVAC_TYPES = [
  "ต้องใช้รถพยาบาล/เปลหาม",
  "ต้องใช้เรือ",
  "ต้องใช้ถังออกซิเจนระหว่างเคลื่อนย้าย",
  "ต้องการอาหารเฉพาะโรค",
  "ต้องการเสื้อผ้า/ผ้าอ้อมผู้ใหญ่",
  "ต้องพกยาประจำตัวติดตัว",
];

export default function Member4Evac() {
  const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
  const m = draft.members[activeMemberIndex];

  const toggle = (t: string) =>
    updateActiveMember((x) => ({
      ...x,
      evacNeeds: {
        ...x.evacNeeds,
        types: x.evacNeeds.types.includes(t) ? x.evacNeeds.types.filter((v) => v !== t) : [...x.evacNeeds.types, t],
      },
    }));

  return (
    <WizardShell
      backTo="/survey/member/3/risk"
      extra={<MemberTabs />}
      nextLabel="ถัดไป"
      nextTo="/survey/member/5/mood"
      progress={{ current: 4, total: 5 }}
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} · ขั้นตอน 4/5`}
      title="ความต้องการพิเศษเวลาอพยพ"
    >
      <Section hint="เลือกได้มากกว่า 1 ข้อ" title="ความต้องการพิเศษ">
        <div className="flex flex-col gap-2">
          {EVAC_TYPES.map((t) => (
            <CheckboxRow key={t} checked={m.evacNeeds.types.includes(t)} label={t} onToggle={() => toggle(t)} />
          ))}
          <CheckboxRow
            checked={m.evacNeeds.types.includes("other")}
            label="อื่น ๆ"
            note="โปรดระบุ"
            noteValue={m.evacNeeds.otherNote}
            onNoteChange={(v) => updateActiveMember((x) => ({ ...x, evacNeeds: { ...x.evacNeeds, otherNote: v } }))}
            onToggle={() => toggle("other")}
          />
        </div>
      </Section>

      {m.evacNeeds.types.includes("ต้องพกยาประจำตัวติดตัว") && (
        <Section title="รายละเอียดยาที่ต้องพกติดตัว">
          <textarea
            className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[13px]"
            placeholder="ชื่อยา / ขนาด / เวลาที่ต้องกิน"
            rows={2}
            value={m.evacNeeds.medicationNote}
            onChange={(e) => updateActiveMember((x) => ({ ...x, evacNeeds: { ...x.evacNeeds, medicationNote: e.target.value } }))}
          />
        </Section>
      )}
    </WizardShell>
  );
}
