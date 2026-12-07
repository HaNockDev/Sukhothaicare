import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput, PhoneInput } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";
import { emptyCaregiver, type Caregiver } from "../../lib/types";

/**
 * "ผู้ดูแล" (caregiver) used to be a free-text name/phone pair typed
 * separately for every member (Member1Info.tsx), then briefly reworked
 * into picking from the household's own vulnerable members — but a
 * caregiver is often someone else entirely (a neighbor, a relative who
 * isn't themselves vulnerable), so this is a real add/edit/delete roster
 * of its own: each entry has its own name/phone, independent of the
 * members list. Sits after the member steps and before the photo step.
 */
export default function StepCaregivers() {
  const { draft, setDraft } = useDraftStore();

  const addCaregiver = () => {
    setDraft((h) => ({ ...h, caregivers: [...h.caregivers, emptyCaregiver()] }));
  };

  const updateCaregiver = (caregiverId: string, patch: Partial<Caregiver>) => {
    setDraft((h) => ({
      ...h,
      caregivers: h.caregivers.map((c) => (c.caregiverId === caregiverId ? { ...c, ...patch } : c)),
    }));
  };

  const removeCaregiver = (caregiverId: string) => {
    setDraft((h) => ({ ...h, caregivers: h.caregivers.filter((c) => c.caregiverId !== caregiverId) }));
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
        title="ผู้ดูแลในครัวเรือนนี้"
        hint="ผู้ดูแลอาจเป็นใครก็ได้ ไม่จำเป็นต้องเป็นสมาชิกกลุ่มเปราะบางที่สำรวจไว้ข้างต้น (เช่น เพื่อนบ้าน หรือญาติที่ไม่ได้ป่วย) — เพิ่มได้มากกว่า 1 คน หรือไม่เพิ่มเลยก็ได้ถ้าไม่มี"
      >
        <div className="flex flex-col gap-3">
          {draft.caregivers.map((c, i) => (
            <div key={c.caregiverId} className="bg-white rounded-xl shadow-card p-3.5">
              <div className="flex items-center justify-between mb-2.5">
                <div className="text-[12px] font-bold text-ink-900">ผู้ดูแลคนที่ {i + 1}</div>
                <button
                  onClick={() => removeCaregiver(c.caregiverId)}
                  className="text-[11.5px] font-semibold text-danger"
                >
                  ลบ
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[11.5px] text-ink-500 mb-1">ชื่อ</div>
                  <TextInput value={c.firstName} onChange={(v) => updateCaregiver(c.caregiverId, { firstName: v })} />
                </div>
                <div>
                  <div className="text-[11.5px] text-ink-500 mb-1">นามสกุล</div>
                  <TextInput value={c.lastName} onChange={(v) => updateCaregiver(c.caregiverId, { lastName: v })} />
                </div>
              </div>
              <div className="mt-3">
                <div className="text-[11.5px] text-ink-500 mb-1">เบอร์โทร</div>
                <PhoneInput value={c.phone} onChange={(v) => updateCaregiver(c.caregiverId, { phone: v })} />
              </div>
            </div>
          ))}

          {draft.caregivers.length === 0 && (
            <div className="text-[12.5px] text-ink-400 py-1">ยังไม่มีผู้ดูแลในรายการนี้</div>
          )}

          <button
            onClick={addCaregiver}
            className="w-full text-[12px] font-semibold text-primary border border-dashed border-primary rounded-xl py-2.5"
          >
            + เพิ่มผู้ดูแล
          </button>
        </div>
      </Section>
    </WizardShell>
  );
}
