import { WizardShell } from "../../components/WizardShell";
import { Section, CheckboxRow } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";
import { memberFullName } from "../../lib/types";

/**
 * "ผู้ดูแล" (caregiver) used to be a free-text name/phone pair typed
 * separately for every member (Member1Info.tsx) — in practice a
 * household's caregiver is usually one of the people already being
 * surveyed in it, so this step replaces that with a single
 * household-level choice: pick who, among the members just entered, acts
 * as caregiver (more than one is fine — e.g. two adult children sharing
 * the role). Sits after the member steps (so there's actually a list to
 * choose from) and before the photo step.
 */
export default function StepCaregivers() {
  const { draft, setDraft } = useDraftStore();

  const toggle = (memberId: string) => {
    setDraft((h) => {
      const has = h.caregiverMemberIds.includes(memberId);
      return {
        ...h,
        caregiverMemberIds: has
          ? h.caregiverMemberIds.filter((id) => id !== memberId)
          : [...h.caregiverMemberIds, memberId],
      };
    });
  };

  return (
    <WizardShell
      title="ผู้ดูแลครัวเรือน"
      subtitle="ขั้นตอน 4 จาก 5 · ครัวเรือน"
      backTo="/survey/member/5/mood"
      nextTo="/survey/photo"
      nextLabel="ถัดไป"
      progress={{ current: 4, total: 5 }}
    >
      <Section
        title="เลือกผู้ดูแล"
        hint="เลือกจากสมาชิกกลุ่มเปราะบางในครัวเรือนนี้ที่ทำหน้าที่ดูแลคนอื่น ๆ (เลือกได้มากกว่า 1 คน ถ้าไม่มีใครดูแลเป็นหลักก็ปล่อยว่างไว้ได้)"
      >
        {draft.members.length === 0 ? (
          <div className="text-[12.5px] text-ink-400 py-2">ยังไม่มีสมาชิกในครัวเรือนนี้ให้เลือก</div>
        ) : (
          <div className="flex flex-col gap-2">
            {draft.members.map((m) => (
              <CheckboxRow
                key={m.memberId}
                label={memberFullName(m) || "(ยังไม่ระบุชื่อ)"}
                checked={draft.caregiverMemberIds.includes(m.memberId)}
                onToggle={() => toggle(m.memberId)}
              />
            ))}
          </div>
        )}
      </Section>
    </WizardShell>
  );
}
