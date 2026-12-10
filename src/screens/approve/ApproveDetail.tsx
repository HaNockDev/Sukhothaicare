import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db, logChange, saveReviewDecision } from "../../lib/db";
import { patchSection, patchStatus } from "../../lib/api";
import { WizardHeader } from "../../components/WizardHeader";
import { RiskDot } from "../../components/StatusPill";
import { InsetList, InsetListRow } from "../../components/ios/InsetList";
import { HouseIcon } from "../../components/HouseIcon";
import { useDraftStore, hasUnsavedDraft } from "../../lib/store";
import { getProfile, isReviewer } from "../../lib/authProfile";
import {
  memberFullName,
  surveyorFullName,
  householdCaregiverNames,
  householdDerivedReviewStatus,
  memberSectionKey,
} from "../../lib/types";

/**
 * Item 5 rework: approving/rejecting is per *member* again, not the whole
 * household in one shot — a household's own review.status is now derived
 * from each member's own decision (review.sectionStatus, keyed by
 * "member:<memberId>" — see lib/types.ts's memberSectionKey and
 * householdDerivedReviewStatus): any member
 * rejected makes the household "rejected", every member approved makes it
 * "approved", anything in between (including nobody decided yet) keeps it
 * "pending_review" in the queue. Earlier feedback asked for one
 * whole-household decision instead of per-section approval; this is a
 * deliberate reversal of that per later feedback, now scoped specifically
 * to *members* (not re-introducing per-section approval for the address/
 * house-type/go-bag cards, which stay informational-only here).
 *
 * This screen itself is reachable by *any* signed-in, approved account —
 * it's also every surveyor's only way to view/edit a household's own data
 * after the initial survey (Main.tsx's household rows link here, on both
 * mobile and tablet; see App.tsx's route comment). What's reviewer-only is
 * the approve/reject UI inside it (`canDecide`, gated by isReviewer()) and
 * the shared /approve queue list — a plain surveyor doesn't even see the
 * "ตรวจสอบ" tab (BottomNav/TabletSidebar) that leads to that queue, but can
 * still open one specific household (their own) from their home list and
 * sees the same cards read-only, with "แก้ไข" links instead of approve/
 * reject buttons. The identity attached to each decision is the real
 * signed-in reviewer (getProfile()), not a hardcoded placeholder.
 */
export default function ApproveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const household = useLiveQuery(() => db.households.get(id!), [id]);
  const [rejectReason, setRejectReason] = useState("");
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const loadDraft = useDraftStore((s) => s.loadDraft);
  const setActiveMemberIndex = useDraftStore((s) => s.setActiveMemberIndex);

  if (!household) {
    return <div className="p-6 text-[12.5px] text-ink-400">ไม่พบข้อมูลครัวเรือนนี้</div>;
  }

  const reviewerName = surveyorFullName(getProfile() ?? { firstName: "", lastName: "" }) || "ผู้ตรวจสอบ";
  // This screen is reachable by every surveyor (it's their only way to
  // view/edit a household's own data after the initial survey — see
  // App.tsx), not just reviewers — but the approve/reject controls below
  // stay reviewer-only; a surveyor sees the same cards read-only, plus
  // the "แก้ไข"/edit-via-tap links, which is the part they actually need.
  const canDecide = isReviewer(getProfile());

  const editAt = (route: string, memberIndex?: number) => {
    if (
      hasUnsavedDraft() &&
      !window.confirm("มีแบบสำรวจที่ยังทำไม่เสร็จ ถ้าแก้ไขครัวเรือนนี้ แบบเดิมจะถูกลบ ดำเนินการต่อไหม?")
    ) {
      return;
    }
    loadDraft(household);
    if (memberIndex !== undefined) setActiveMemberIndex(memberIndex);
    navigate(route);
  };

  const decideMember = async (memberId: string, status: "approved" | "rejected") => {
    const key = memberSectionKey(memberId);
    const oldSectionStatus = household.review.sectionStatus[key] ?? "pending";
    const nextSectionStatus = { ...household.review.sectionStatus, [key]: status };
    const derivedStatus = householdDerivedReviewStatus(household.members, nextSectionStatus);
    const reasonForThisReject = status === "rejected" ? rejectReason.trim() || null : null;

    setBusyMemberId(memberId);
    setError(null);

    const updated = {
      ...household,
      review: {
        ...household.review,
        sectionStatus: nextSectionStatus,
        status: derivedStatus,
        reviewedBy: reviewerName,
        reviewedAt: new Date().toISOString(),
        // Single household-level field, so with several members rejected
        // for different reasons only the most recent reason is kept here
        // — each member's own reason still lands in the audit log below.
        rejectReason: reasonForThisReject ?? (derivedStatus === "rejected" ? household.review.rejectReason : null),
      },
    };
    // Not saveHousehold: that would queue the record for /sync, which is
    // surveyor-only, so a reviewer device would hold it as unsynced forever.
    await saveReviewDecision(updated);
    await logChange({
      householdUuid: household.householdUuid,
      memberId,
      fieldPath: `review.sectionStatus.${key}`,
      oldValue: oldSectionStatus,
      newValue: status,
      changedBy: reviewerName,
      source: "review_portal",
    });

    const sectionResult = await patchSection(household.householdUuid, key, status, reviewerName);
    if (!sectionResult.ok) {
      setError(`บันทึกการตัดสินใจสมาชิกคนนี้ไปเซิร์ฟเวอร์ไม่สำเร็จ: ${sectionResult.error} (บันทึกในเครื่องไว้แล้ว จะลองใหม่เมื่อซิงก์ครั้งถัดไป)`);
    } else if (sectionResult.data) {
      await saveReviewDecision(sectionResult.data);
    }
    if (derivedStatus !== "pending_review") {
      const statusResult = await patchStatus(household.householdUuid, derivedStatus, reviewerName, reasonForThisReject ?? undefined);
      if (!statusResult.ok) {
        setError(`บันทึกสถานะครัวเรือนไปเซิร์ฟเวอร์ไม่สำเร็จ: ${statusResult.error} (บันทึกในเครื่องไว้แล้ว จะลองใหม่เมื่อซิงก์ครั้งถัดไป)`);
      } else if (statusResult.data) {
        await saveReviewDecision(statusResult.data);
      }
    }

    setBusyMemberId(null);
    if (status === "rejected") setRejectReason("");
    if (derivedStatus !== "pending_review") navigate("/approve");
  };

  const householdTitle = `ครัวเรือนของ ${surveyorFullName(household.surveyor) || "(ไม่ระบุผู้สำรวจ)"}`;

  return (
    <div className="h-full flex flex-col bg-ink-50">
      <WizardHeader
        title={householdTitle}
        subtitle={`${household.members.length} คนในครัวเรือน · ${canDecide ? "ตรวจสอบและอนุมัติ" : "ดู/แก้ไขข้อมูล"}`}
        backTo="/approve"
      />
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:py-6">
        <div className="flex flex-col gap-4 tablet:max-w-xl tablet:mx-auto">
          <div className="flex items-center gap-2 bg-white rounded-xl shadow-card px-3.5 py-3">
            <div className="w-9 h-9 rounded-lg bg-primary-tint flex items-center justify-center flex-shrink-0">
              <HouseIcon className="w-[18px] h-[18px] text-primary" />
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-bold text-ink-900 truncate">{household.addressText || "ยังไม่ระบุที่อยู่"}</div>
              <div className="text-[11.5px] text-ink-400 truncate">{household.members.length} คนกลุ่มเปราะบางในครัวเรือน</div>
            </div>
          </div>

          <InsetList caption="ที่อยู่">
            <InsetListRow
              chevron
              last
              onClick={() => editAt("/survey/pin")}
              title={household.addressText || "ยังไม่ระบุที่อยู่"}
              subtitle={household.access.landmark || "ไม่มีจุดสังเกต"}
            />
          </InsetList>

          <InsetList caption="ลักษณะบ้าน">
            <InsetListRow
              chevron
              last
              onClick={() => editAt("/survey/house-type")}
              title={household.houseStructure || "ยังไม่ระบุลักษณะบ้าน"}
            />
          </InsetList>

          <InsetList caption="ถุงยังชีพ">
            <InsetListRow
              chevron
              last
              onClick={() => editAt("/survey/go-bag")}
              title={household.goBagStatus || "ยังไม่ระบุสถานะถุงยังชีพ"}
            />
          </InsetList>

          <InsetList caption="ผู้ดูแลครัวเรือน">
            <InsetListRow chevron last onClick={() => editAt("/survey/caregivers")} title={householdCaregiverNames(household)} />
          </InsetList>

          <div>
            <div className="text-[11px] font-semibold text-ink-400 uppercase tracking-wide px-1 mb-1.5">
              สมาชิกกลุ่มเปราะบางในครัวเรือน ({household.members.length})
            </div>
            <div className="flex flex-col gap-2.5">
              {household.members.map((m, i) => {
                const decision = household.review.sectionStatus[memberSectionKey(m.memberId)] ?? "pending";
                return (
                  <div key={m.memberId} className="bg-white rounded-xl shadow-card p-3.5">
                    <button
                      onClick={() => editAt("/survey/member/1/info", i)}
                      className="w-full flex items-center gap-2.5 text-left mb-2.5"
                    >
                      <RiskDot level={m.riskLevel} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-semibold text-ink-900 truncate">
                          สมาชิกคนที่ {i + 1}: {memberFullName(m) || "(ไม่ระบุชื่อ)"}
                        </div>
                        <div className="text-[11px] text-ink-400 truncate">สิทธิ: {m.insuranceType || "—"}</div>
                      </div>
                      <span
                        className={`flex-shrink-0 text-[10.5px] font-bold rounded-full px-2 py-0.5 ${
                          decision === "approved"
                            ? "bg-success-bg text-success"
                            : decision === "rejected"
                              ? "bg-danger-bg text-danger"
                              : "bg-pending-bg text-pending-text"
                        }`}
                      >
                        {decision === "approved" ? "อนุมัติแล้ว" : decision === "rejected" ? "ตีกลับแล้ว" : "รอตัดสินใจ"}
                      </span>
                    </button>
                    {canDecide && (
                      <div className="flex gap-2">
                        <button
                          disabled={busyMemberId === m.memberId}
                          onClick={() => decideMember(m.memberId, "rejected")}
                          className="flex-1 bg-white border border-danger text-danger rounded-xl py-2 text-[12.5px] font-bold disabled:opacity-60"
                        >
                          ตีกลับ
                        </button>
                        <button
                          disabled={busyMemberId === m.memberId}
                          onClick={() => decideMember(m.memberId, "approved")}
                          className="flex-1 bg-success text-white rounded-xl py-2 text-[12.5px] font-bold disabled:opacity-60"
                        >
                          อนุมัติ
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => editAt("/survey/member/1/info", household.members.length ? household.members.length - 1 : 0)}
              className="w-full mt-2.5 text-[12px] font-semibold text-primary border border-dashed border-primary rounded-xl py-2.5"
            >
              + แก้ไข/เพิ่มสมาชิกในครัวเรือนนี้
            </button>
          </div>

          {/* Reject-reason box and any error feed only make sense next to
              the approve/reject buttons above — a surveyor viewing their
              own household read-only gets neither. */}
          {canDecide && (
            <div>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="เหตุผลการตีกลับ (ถ้ามี) — กรอกก่อนกดตีกลับสมาชิกคนที่ต้องการ"
                rows={2}
                className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[12.5px]"
              />
              {error && <div className="text-[11.5px] text-danger mt-2">{error}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
