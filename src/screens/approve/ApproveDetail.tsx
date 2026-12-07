import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db, logChange, saveHousehold } from "../../lib/db";
import { patchStatus } from "../../lib/api";
import { WizardHeader } from "../../components/WizardHeader";
import { RiskDot } from "../../components/StatusPill";
import { useDraftStore } from "../../lib/store";
import { memberFullName, surveyorFullName } from "../../lib/types";

const REVIEWER_NAME = "สสจ. reviewer"; // TODO: wire to the signed-in reviewer's identity

/**
 * Item 9 rework: this used to let each section — location, house, and every
 * individual member — be approved or rejected on its own, which read as
 * "approving a person" rather than "approving a household". The feedback
 * was explicit that a household should be reviewed and decided on as one
 * unit, with members as information you look at inside it, not separate
 * approval targets. So this screen is now read-only cards (household info,
 * then one card per member) plus a single ตีกลับ/อนุมัติ decision for the
 * whole household at the bottom — the per-section approve/reject state
 * (`review.sectionStatus`) and its API calls are gone.
 *
 * Each card also gets a "แก้ไข" button, answering "การเข้าไปแก้ไขและเพิ่ม
 * สมาชิกทำยังไง": it loads this saved household back into the same survey
 * wizard draft (loadDraft) and jumps straight to the relevant step, so
 * editing or adding a member reuses the existing survey screens — including
 * MemberTabs' "+ เพิ่มคน" — instead of a separate edit UI. Saving from the
 * wizard's Review step upserts the same householdUuid, so it updates this
 * record rather than creating a new one.
 */
function InfoCard({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl p-3.5 shadow-card">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12.5px] font-bold text-ink-900">{title}</span>
        <button onClick={onEdit} className="text-[11.5px] font-semibold text-primary">
          แก้ไข
        </button>
      </div>
      <div>{children}</div>
    </div>
  );
}

export default function ApproveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const household = useLiveQuery(() => db.households.get(id!), [id]);
  const [rejectReason, setRejectReason] = useState("");
  const loadDraft = useDraftStore((s) => s.loadDraft);
  const setActiveMemberIndex = useDraftStore((s) => s.setActiveMemberIndex);

  if (!household) {
    return <div className="p-6 text-[12.5px] text-ink-400">ไม่พบข้อมูลครัวเรือนนี้</div>;
  }

  const editAt = (route: string, memberIndex?: number) => {
    loadDraft(household);
    if (memberIndex !== undefined) setActiveMemberIndex(memberIndex);
    navigate(route);
  };

  const finalize = async (status: "approved" | "rejected") => {
    const updated = { ...household, review: { ...household.review, status, reviewedAt: new Date().toISOString(), rejectReason: status === "rejected" ? rejectReason : null } };
    await saveHousehold(updated);
    await logChange({
      householdUuid: household.householdUuid,
      memberId: null,
      fieldPath: "review.status",
      oldValue: household.review.status,
      newValue: status,
      changedBy: REVIEWER_NAME,
      source: "review_portal",
    });
    patchStatus(household.householdUuid, status, REVIEWER_NAME, status === "rejected" ? rejectReason : undefined);
    navigate("/approve");
  };

  const householdTitle = `ครัวเรือนของ ${surveyorFullName(household.surveyor) || "(ไม่ระบุผู้สำรวจ)"}`;

  return (
    <div className="h-full flex flex-col bg-ink-50">
      <WizardHeader title={householdTitle} subtitle={`${household.members.length} คนในครัวเรือน &middot; ตรวจสอบและอนุมัติ`} backTo="/approve" />
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:py-6">
        <div className="flex flex-col gap-3 tablet:max-w-3xl tablet:mx-auto tablet:grid tablet:grid-cols-2 tablet:gap-3 tablet:items-start">
          <InfoCard title="ตำแหน่ง / ทางเข้าบ้าน" onEdit={() => editAt("/survey/pin")}>
            <div className="text-[12px] text-ink-700">{household.addressText || "—"}</div>
            <div className="text-[11px] text-ink-400">{household.access.landmark}</div>
          </InfoCard>

          <InfoCard title="ลักษณะบ้าน / ถุงยังชีพ" onEdit={() => editAt("/survey/house-type")}>
            <div className="text-[12px] text-ink-700">{household.houseStructure}</div>
            <div className="text-[11px] text-ink-400">Go-Bag: {household.goBagStatus}</div>
          </InfoCard>

          {household.members.map((m, i) => (
            <InfoCard
              key={m.memberId}
              title={`สมาชิกคนที่ ${i + 1}: ${memberFullName(m) || "(ไม่ระบุชื่อ)"}`}
              onEdit={() => editAt("/survey/member/1/info", i)}
            >
              <div className="flex items-center gap-1.5 text-[12px] text-ink-700">
                <RiskDot level={m.riskLevel} /> {m.riskLevel ?? "—"}
              </div>
              <div className="text-[11px] text-ink-400">สิทธิ: {m.insuranceType || "—"}</div>
            </InfoCard>
          ))}

          <button
            onClick={() => editAt("/survey/member/1/info", household.members.length ? household.members.length - 1 : 0)}
            className="text-[12px] font-semibold text-primary border border-dashed border-primary rounded-xl py-2.5"
          >
            + แก้ไข/เพิ่มสมาชิกในครัวเรือนนี้
          </button>
        </div>

        <div className="mt-3 tablet:max-w-3xl tablet:mx-auto">
          <textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="เหตุผลการตีกลับ (ถ้ามี)"
            rows={2}
            className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[12.5px]"
          />
        </div>
      </div>

      <div className="flex-shrink-0 bg-white border-t border-ink-100 px-4 py-3 pb-5 tablet:px-8">
        <div className="flex gap-2.5 tablet:max-w-3xl tablet:mx-auto">
          <button onClick={() => finalize("rejected")} className="flex-1 bg-white border border-danger text-danger rounded-xl py-3 text-[13px] font-bold">
            ตีกลับทั้งฉบับ
          </button>
          <button onClick={() => finalize("approved")} className="flex-[2] bg-success text-white rounded-xl py-3 text-[13px] font-bold">
            อนุมัติทั้งครัวเรือน
          </button>
        </div>
      </div>
    </div>
  );
}
