import { WizardShell } from "../../components/WizardShell";
import { Section, CheckboxRow, RadioCardGroup } from "../../components/FormPrimitives";
import { MemberTabs } from "../../components/MemberTabs";
import { useDraftStore } from "../../lib/store";
import type { MoodCategory } from "../../lib/types";

const CATEGORIES: { value: MoodCategory; label: string }[] = [
  { value: "normal", label: "ปกติ ไม่พบความเครียดผิดปกติ" },
  { value: "high_stress", label: "เครียดสูง" },
  { value: "depression_risk", label: "เข้าข่ายซึมเศร้า" },
  { value: "suicide_risk", label: "มีความเสี่ยงทำร้ายตนเอง" },
  { value: "burnout_unresponsive", label: "หมดไฟ/ไม่ตอบสนองต่อการพูดคุย" },
];

/**
 * Sensitive mental-health screening (PDPA special category): requires its own
 * explicit, separately-logged consent before any category can be recorded —
 * distinct from the general health-data consent on step 1, per the PDPA
 * requirement the user confirmed earlier.
 */
export default function Member5Mood() {
  const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
  const m = draft.members[activeMemberIndex];

  return (
    <WizardShell
      title="การคัดกรองสุขภาพจิต"
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} &middot; ขั้นตอน 5/5`}
      backTo="/survey/member/4/evac"
      nextTo="/survey/photo"
      nextLabel="ถัดไป: ถ่ายรูป"
      progress={{ current: 5, total: 5 }}
      extra={<MemberTabs />}
    >
      <div className="bg-primary-tint border border-primary/20 rounded-xl p-3">
        <CheckboxRow
          label="ได้รับความยินยอมจากผู้เปราะบาง/ผู้ดูแล ในการประเมินและบันทึกข้อมูลสุขภาพจิตโดยเฉพาะ (PDPA)"
          checked={m.mood.consentGiven}
          onToggle={() =>
            updateActiveMember((x) => ({
              ...x,
              mood: { ...x.mood, consentGiven: !x.mood.consentGiven, assessedAt: !x.mood.consentGiven ? new Date().toISOString() : null },
            }))
          }
        />
      </div>

      {m.mood.consentGiven ? (
        <Section title="ผลการสังเกต/คัดกรองเบื้องต้น" required>
          <RadioCardGroup
            options={CATEGORIES}
            value={m.mood.category}
            onChange={(v) => updateActiveMember((x) => ({ ...x, mood: { ...x.mood, category: v } }))}
          />
        </Section>
      ) : (
        <div className="text-[12px] text-ink-400 italic">
          จะสามารถบันทึกผลการประเมินสุขภาพจิตได้ หลังได้รับความยินยอมด้านบน
        </div>
      )}
    </WizardShell>
  );
}
