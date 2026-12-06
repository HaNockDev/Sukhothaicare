import { WizardShell } from "../../components/WizardShell";
import { Section, CheckboxRow } from "../../components/FormPrimitives";
import { MemberTabs } from "../../components/MemberTabs";
import { useDraftStore } from "../../lib/store";
import type { RiskLevel } from "../../lib/types";

const LEVELS: { value: RiskLevel; label: string; dot: string; desc: string }[] = [
  { value: "critical_red", label: "สีแดง &middot; เสี่ยงวิกฤต", dot: "bg-danger", desc: "ช่วยเหลือตัวเองไม่ได้เลย ต้องอพยพก่อนลำดับแรก" },
  { value: "high_yellow", label: "สีเหลือง &middot; เสี่ยงสูง", dot: "bg-riskHigh", desc: "ช่วยเหลือตัวเองได้บางส่วน ต้องมีผู้ช่วยตอนอพยพ" },
  { value: "low_white", label: "สีขาว &middot; เสี่ยงต่ำ", dot: "bg-white border border-ink-200", desc: "ช่วยเหลือตัวเองได้ ติดตามตามปกติ" },
];

const CRITERIA_BY_LEVEL: Record<RiskLevel, string[]> = {
  critical_red: ["ผู้ป่วยติดเตียง", "พิการรุนแรง/ช่วยเหลือตัวเองไม่ได้", "ใช้เครื่องช่วยหายใจ/อุปกรณ์การแพทย์ต่อเนื่อง"],
  high_yellow: ["ผู้สูงอายุ 60 ปีขึ้นไปที่อยู่คนเดียว", "พิการบางส่วน", "หญิงตั้งครรภ์", "โรคเรื้อรังที่ต้องกินยาต่อเนื่อง"],
  low_white: ["ผู้สูงอายุที่ยังช่วยเหลือตัวเองได้", "เด็กเล็กที่มีผู้ปกครองดูแล"],
};

export default function Member3Risk() {
  const { draft, activeMemberIndex, updateActiveMember } = useDraftStore();
  const m = draft.members[activeMemberIndex];
  const criteriaOptions = m.riskLevel ? CRITERIA_BY_LEVEL[m.riskLevel] : [];

  const toggleCriterion = (c: string) =>
    updateActiveMember((x) => ({
      ...x,
      riskCriteria: x.riskCriteria.includes(c) ? x.riskCriteria.filter((v) => v !== c) : [...x.riskCriteria, c],
    }));

  return (
    <WizardShell
      title="ระดับความเสี่ยง"
      subtitle={`สมาชิกคนที่ ${activeMemberIndex + 1} &middot; ขั้นตอน 3/5`}
      backTo="/survey/member/2/medical"
      nextTo="/survey/member/4/evac"
      nextLabel="ถัดไป"
      progress={{ current: 3, total: 5 }}
      extra={<MemberTabs />}
    >
      <Section title="ระดับความเสี่ยง" required>
        <div className="flex flex-col gap-2">
          {LEVELS.map((l) => {
            const sel = m.riskLevel === l.value;
            return (
              <button
                key={l.value}
                onClick={() => updateActiveMember((x) => ({ ...x, riskLevel: l.value, riskCriteria: [] }))}
                className={`text-left rounded-xl px-3.5 py-3 flex items-start gap-2.5 ${
                  sel ? "bg-primary-tint border-[1.5px] border-primary" : "bg-white border-[1.5px] border-ink-100"
                }`}
              >
                <span className={`w-3 h-3 rounded-full mt-0.5 flex-shrink-0 ${l.dot}`} />
                <div>
                  <div className="text-[13px] font-bold text-ink-900">{l.label}</div>
                  <div className="text-[11px] text-ink-400 mt-0.5">{l.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </Section>

      {m.riskLevel && (
        <Section title="เข้าข่ายเกณฑ์ใดบ้าง" hint="เลือกได้มากกว่า 1 ข้อ">
          <div className="flex flex-col gap-2">
            {criteriaOptions.map((c) => (
              <CheckboxRow key={c} label={c} checked={m.riskCriteria.includes(c)} onToggle={() => toggleCriterion(c)} />
            ))}
            <CheckboxRow
              label="อื่น ๆ"
              checked={m.riskCriteria.some((c) => c.startsWith("อื่น ๆ:"))}
              onToggle={() =>
                updateActiveMember((x) => ({
                  ...x,
                  riskCriteria: x.riskCriteria.some((c) => c.startsWith("อื่น ๆ:"))
                    ? x.riskCriteria.filter((c) => !c.startsWith("อื่น ๆ:"))
                    : [...x.riskCriteria, "อื่น ๆ:"],
                }))
              }
              note="โปรดระบุ"
              noteValue={m.riskCriteria.find((c) => c.startsWith("อื่น ๆ:"))?.replace("อื่น ๆ:", "") ?? ""}
              onNoteChange={(v) =>
                updateActiveMember((x) => ({
                  ...x,
                  riskCriteria: [...x.riskCriteria.filter((c) => !c.startsWith("อื่น ๆ:")), `อื่น ๆ:${v}`],
                }))
              }
            />
          </div>
        </Section>
      )}
    </WizardShell>
  );
}
