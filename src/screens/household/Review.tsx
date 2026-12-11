import { useNavigate } from "react-router-dom";
import { WizardHeader } from "../../components/WizardHeader";
import { useDraftStore } from "../../lib/store";
import { saveHousehold, logChange } from "../../lib/db";
import { syncAll } from "../../lib/sync";
import { StatusPill, RiskDot } from "../../components/StatusPill";
import { memberFullName, surveyorFullName, householdCaregiverNames } from "../../lib/types";

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-1.5 border-b border-ink-50 last:border-0">
      <span className="text-[12px] text-ink-400 flex-shrink-0">{label}</span>
      <span className="text-[12.5px] text-ink-900 text-right">{value || "—"}</span>
    </div>
  );
}

function Card({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl shadow-card p-3.5">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[12.5px] font-bold text-ink-900">{title}</span>
        <button onClick={onEdit} className="text-[11.5px] font-semibold text-primary">
          แก้ไข
        </button>
      </div>
      {children}
    </div>
  );
}

export default function Review() {
  const navigate = useNavigate();
  const { draft, resetDraft, setActiveMemberIndex } = useDraftStore();

  const submit = async () => {
    const h = { ...draft, review: { ...draft.review, status: "submitted" as const } };
    await saveHousehold(h);
    await logChange({
      householdUuid: h.householdUuid,
      memberId: null,
      fieldPath: "review.status",
      oldValue: "draft",
      newValue: "submitted",
      changedBy: surveyorFullName(h.surveyor) || "unknown_surveyor",
      source: "survey_app_offline",
    });
    resetDraft();
    void syncAll();
    navigate("/");
  };

  return (
    <div className="h-full flex flex-col bg-ink-50">
      <WizardHeader title="ตรวจทานก่อนบันทึก" subtitle="ขั้นสุดท้าย" backTo="/survey/photo" />
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:py-6">
        <div className="flex flex-col gap-3 tablet:max-w-xl tablet:mx-auto">
          {/* ผู้สำรวจ info comes from the logged-in account (see Main.tsx's
              startNewSurvey) and is no longer edited per-household — "แก้ไข"
              goes to the account's own profile screen (/register's approved
              view), where a correction applies to every future survey too. */}
          <Card title="ผู้สำรวจ" onEdit={() => navigate("/register")}>
            <ReviewRow label="ชื่อ" value={surveyorFullName(draft.surveyor)} />
            <ReviewRow label="เบอร์โทร" value={draft.surveyor.phone} />
          </Card>

          <Card title="ตำแหน่ง/ทางเข้า" onEdit={() => navigate("/survey/pin")}>
            <ReviewRow label="ที่อยู่" value={draft.addressText} />
            <ReviewRow label="ทางเข้า" value={draft.access.accessType ?? ""} />
            <ReviewRow label="จุดสังเกต" value={draft.access.landmark} />
          </Card>

          <Card title="ลักษณะบ้าน / ถุงยังชีพ" onEdit={() => navigate("/survey/house-type")}>
            <ReviewRow label="โครงสร้างบ้าน" value={draft.houseStructure ?? ""} />
            <ReviewRow label="Go-Bag" value={draft.goBagStatus ?? ""} />
          </Card>

          {draft.members.map((m, i) => (
            <Card key={m.memberId} title={`สมาชิกคนที่ ${i + 1}: ${memberFullName(m) || "(ไม่ระบุชื่อ)"}`} onEdit={() => { setActiveMemberIndex(i); navigate("/survey/member/1/info"); }}>
              <div className="flex items-center gap-1.5 py-1">
                <RiskDot level={m.riskLevel} />
                <span className="text-[12.5px] text-ink-900">{m.riskLevel ?? "ยังไม่ระบุความเสี่ยง"}</span>
              </div>
              <ReviewRow label="สิทธิรักษา" value={m.insuranceType} />
              <ReviewRow label="ยินยอม PDPA" value={m.healthDataConsent ? "ยินยอมแล้ว" : "ยังไม่ยินยอม"} />
            </Card>
          ))}

          <Card title="ผู้ดูแลครัวเรือน" onEdit={() => navigate("/survey/caregivers")}>
            <ReviewRow label="ผู้ดูแล" value={householdCaregiverNames(draft)} />
          </Card>

          <div className="flex items-center gap-2 text-[11.5px] text-ink-400 justify-center py-2">
            <StatusPill status="draft" /> จะเปลี่ยนเป็น "รอตรวจสอบ" หลังกดบันทึก (ซิงก์ขึ้นระบบกลางให้อัตโนมัติ)
          </div>
        </div>
      </div>
      <div className="flex-shrink-0 bg-white border-t border-ink-100 px-4 py-3 pb-5 tablet:px-8">
        <div className="tablet:max-w-xl tablet:mx-auto">
          <button onClick={submit} className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold">
            บันทึกข้อมูลครัวเรือนนี้
          </button>
        </div>
      </div>
    </div>
  );
}
