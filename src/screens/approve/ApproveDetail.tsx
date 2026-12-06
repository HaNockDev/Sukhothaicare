import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";
import { db, logChange, saveHousehold } from "../../lib/db";
import { patchSection, patchStatus } from "../../lib/api";
import { WizardHeader } from "../../components/WizardHeader";
import { RiskDot } from "../../components/StatusPill";

const REVIEWER_NAME = "สสจ. reviewer"; // TODO: wire to the signed-in reviewer's identity

type SectionKey = "location" | "house" | string; // "member:<memberId>"
type SectionStatus = "approved" | "pending" | "rejected";

function ApproveSection({
  title,
  status,
  onApprove,
  onReject,
  children,
}: {
  title: string;
  status: SectionStatus;
  onApprove: () => void;
  onReject: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`bg-white rounded-xl p-3.5 shadow-card border ${
        status === "approved" ? "border-success/30" : status === "rejected" ? "border-danger/30" : "border-transparent"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[12.5px] font-bold text-ink-900">{title}</span>
        {status === "approved" && <span className="text-[10.5px] font-bold text-success">✓ อนุมัติแล้ว</span>}
        {status === "rejected" && <span className="text-[10.5px] font-bold text-danger">✗ ตีกลับ</span>}
      </div>
      <div className="mb-2.5">{children}</div>
      <div className="flex gap-2">
        <button
          onClick={onReject}
          className={`flex-1 rounded-lg py-2 text-[11.5px] font-bold border ${
            status === "rejected" ? "bg-danger-bg border-danger text-danger" : "bg-white border-ink-200 text-ink-700"
          }`}
        >
          ตีกลับ
        </button>
        <button
          onClick={onApprove}
          className={`flex-1 rounded-lg py-2 text-[11.5px] font-bold ${
            status === "approved" ? "bg-success text-white" : "bg-success-bg text-success"
          }`}
        >
          อนุมัติ
        </button>
      </div>
    </div>
  );
}

export default function ApproveDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const household = useLiveQuery(() => db.households.get(id!), [id]);
  const [rejectReason, setRejectReason] = useState("");

  if (!household) {
    return <div className="p-6 text-[12.5px] text-ink-400">ไม่พบข้อมูลครัวเรือนนี้</div>;
  }

  const setSection = async (key: SectionKey, status: SectionStatus) => {
    const oldStatus = household.review.sectionStatus[key] ?? "pending";
    const updated = {
      ...household,
      review: { ...household.review, sectionStatus: { ...household.review.sectionStatus, [key]: status } },
    };
    await saveHousehold(updated);
    await logChange({
      householdUuid: household.householdUuid,
      memberId: key.startsWith("member:") ? key.slice(7) : null,
      fieldPath: `review.sectionStatus.${key}`,
      oldValue: oldStatus,
      newValue: status,
      changedBy: REVIEWER_NAME,
      source: "review_portal",
    });
    // Best-effort push to the test backend — see docs/API.md §5. Silently
    // no-ops if VITE_API_BASE_URL isn't configured or the request fails;
    // the local write above is already the source of truth either way.
    patchSection(household.householdUuid, key, status, REVIEWER_NAME);
  };

  const sectionStatus = (key: string): SectionStatus => (household.review.sectionStatus[key] as SectionStatus) ?? "pending";

  const allSectionsApproved =
    sectionStatus("location") === "approved" &&
    sectionStatus("house") === "approved" &&
    household.members.every((m) => sectionStatus(`member:${m.memberId}`) === "approved");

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

  return (
    <div className="h-full flex flex-col bg-ink-50">
      <WizardHeader title={household.members[0]?.name || "(ไม่ระบุชื่อ)"} subtitle="ตรวจสอบและอนุมัติรายครัวเรือน" backTo="/approve" />
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:py-6">
        <div className="flex flex-col gap-3 tablet:max-w-3xl tablet:mx-auto tablet:grid tablet:grid-cols-2 tablet:gap-3 tablet:items-start">
          <ApproveSection
            title="ตำแหน่ง / ทางเข้าบ้าน"
            status={sectionStatus("location")}
            onApprove={() => setSection("location", "approved")}
            onReject={() => setSection("location", "rejected")}
          >
            <div className="text-[12px] text-ink-700">{household.addressText || "—"}</div>
            <div className="text-[11px] text-ink-400">{household.access.landmark}</div>
          </ApproveSection>

          <ApproveSection
            title="ลักษณะบ้าน / ถุงยังชีพ"
            status={sectionStatus("house")}
            onApprove={() => setSection("house", "approved")}
            onReject={() => setSection("house", "rejected")}
          >
            <div className="text-[12px] text-ink-700">{household.houseStructure}</div>
            <div className="text-[11px] text-ink-400">Go-Bag: {household.goBagStatus}</div>
          </ApproveSection>

          {household.members.map((m) => (
            <ApproveSection
              key={m.memberId}
              title={`สมาชิก: ${m.name || "(ไม่ระบุชื่อ)"}`}
              status={sectionStatus(`member:${m.memberId}`)}
              onApprove={() => setSection(`member:${m.memberId}`, "approved")}
              onReject={() => setSection(`member:${m.memberId}`, "rejected")}
            >
              <div className="flex items-center gap-1.5 text-[12px] text-ink-700">
                <RiskDot level={m.riskLevel} /> {m.riskLevel ?? "—"}
              </div>
              <div className="text-[11px] text-ink-400">สิทธิ: {m.insuranceType || "—"}</div>
            </ApproveSection>
          ))}
        </div>

        {!allSectionsApproved && (
          <div className="mt-3 tablet:max-w-3xl tablet:mx-auto">
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="เหตุผลการตีกลับ (ถ้ามี)"
              rows={2}
              className="w-full box-border border border-ink-200 rounded-xl px-3 py-2.5 text-[12.5px]"
            />
          </div>
        )}
      </div>

      <div className="flex-shrink-0 bg-white border-t border-ink-100 px-4 py-3 pb-5 tablet:px-8">
        <div className="flex gap-2.5 tablet:max-w-3xl tablet:mx-auto">
          <button onClick={() => finalize("rejected")} className="flex-1 bg-white border border-danger text-danger rounded-xl py-3 text-[13px] font-bold">
            ตีกลับทั้งฉบับ
          </button>
          <button
            onClick={() => finalize("approved")}
            disabled={!allSectionsApproved}
            className={`flex-[2] rounded-xl py-3 text-[13px] font-bold ${
              allSectionsApproved ? "bg-success text-white" : "bg-ink-100 text-ink-400"
            }`}
          >
            อนุมัติทั้งฉบับ {allSectionsApproved ? "" : "(ต้องอนุมัติครบทุกส่วนก่อน)"}
          </button>
        </div>
      </div>
    </div>
  );
}
