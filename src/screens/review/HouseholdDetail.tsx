import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLiveQuery } from "dexie-react-hooks";

import { Textarea } from "@/components/ui/Textarea";
import { Clay } from "@/components/ui/Clay";
import { db } from "@/db/schema";
import { logChange, saveReviewDecision } from "@/db/households";
import { patchSection, patchStatus } from "@/services/api";
import { WizardHeader } from "@/components/layout/WizardHeader";
import { useGoBack } from "@/hooks/useGoBack";
import { RiskDot } from "@/components/domain/StatusPill";
import { InsetList, InsetListRow } from "@/components/ui";
import { Button } from "@/components/ui/Button";
import { HouseIcon } from "@/components/domain/HouseIcon";
import { askConfirm } from "@/stores/confirm";
import { useDraftStore, hasUnsavedDraft } from "@/stores/draft";
import { getProfile, isReviewer } from "@/services/authProfile";
import {
	memberFullName,
	surveyorFullName,
	householdCaregiverNames,
	householdDerivedReviewStatus,
	memberSectionKey,
} from "@/utils/household";

/**
 * Item 5 rework: approving/rejecting is per *member* again, not the whole
 * household in one shot — a household's own review.status is now derived
 * from each member's own decision (review.sectionStatus, keyed by
 * "member:<memberId>" — see utils/household.ts's memberSectionKey and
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
 * after the initial survey (Home.tsx's household rows link here, on both
 * mobile and tablet; see app/App.tsx's route comment). What's reviewer-only is
 * the approve/reject UI inside it (`canDecide`, gated by isReviewer()) and
 * the shared /approve queue list — a plain surveyor doesn't even see the
 * "ตรวจสอบ" tab (BottomNav/SideRail) that leads to that queue, but can
 * still open one specific household (their own) from their home list and
 * sees the same cards read-only, with "แก้ไข" links instead of approve/
 * reject buttons. The identity attached to each decision is the real
 * signed-in reviewer (getProfile()), not a hardcoded placeholder.
 */
export default function HouseholdDetail() {
	const { id } = useParams();
	const navigate = useNavigate();
	// Back to wherever the reviewer opened this from (Home or ตรวจสอบ).
	const goBack = useGoBack("/approve");
	const household = useLiveQuery(() => db.households.get(id!), [id]);
	const [rejectReason, setRejectReason] = useState("");
	const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const loadDraft = useDraftStore((s) => s.loadDraft);
	const setActiveMemberIndex = useDraftStore((s) => s.setActiveMemberIndex);

	if (!household) {
		return <div className="p-6 text-[0.78125rem] text-ink-400">ไม่พบข้อมูลครัวเรือนนี้</div>;
	}

	const reviewerName =
		surveyorFullName(getProfile() ?? { firstName: "", lastName: "" }) || "ผู้ตรวจสอบ";
	// This screen is reachable by every surveyor (it's their only way to
	// view/edit a household's own data after the initial survey — see
	// app/App.tsx), not just reviewers — but the approve/reject controls below
	// stay reviewer-only; a surveyor sees the same cards read-only, plus
	// the "แก้ไข"/edit-via-tap links, which is the part they actually need.
	const canDecide = isReviewer(getProfile());

	const editAt = async (route: string, memberIndex?: number) => {
		if (
			hasUnsavedDraft() &&
			!(await askConfirm({
				title: "มีแบบสำรวจที่ยังทำไม่เสร็จ",
				message: "ถ้าแก้ไขครัวเรือนนี้ แบบสำรวจเดิมจะถูกลบ",
				confirmLabel: "ลบแบบเดิม",
				tone: "danger",
			}))
		) {
			return;
		}
		loadDraft(household);
		if (memberIndex !== undefined) setActiveMemberIndex(memberIndex);
		navigate(route);
	};

	const rejectMember = async (memberId: string, name: string) => {
		const reason = rejectReason.trim();
		const confirmed = await askConfirm({
			title: `ตีกลับ ${name || "สมาชิกคนนี้"}`,
			message: reason ? `เหตุผล: ${reason}` : "ยังไม่ได้กรอกเหตุผล ต้องการตีกลับเลยไหม?",
			confirmLabel: "ตีกลับ",
			tone: "danger",
		});

		if (confirmed) await decideMember(memberId, "rejected");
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
				rejectReason:
					reasonForThisReject ??
					(derivedStatus === "rejected" ? household.review.rejectReason : null),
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

		const sectionResult = await patchSection(
			household.householdUuid,
			key,
			status,
			reviewerName
		);

		if (!sectionResult.ok) {
			setError(
				`บันทึกการตัดสินใจสมาชิกคนนี้ไปเซิร์ฟเวอร์ไม่สำเร็จ: ${sectionResult.error} (บันทึกในเครื่องไว้แล้ว จะลองใหม่เมื่อซิงก์ครั้งถัดไป)`
			);
		} else if (sectionResult.data) {
			await saveReviewDecision(sectionResult.data);
		}
		if (derivedStatus !== "pending_review") {
			const statusResult = await patchStatus(
				household.householdUuid,
				derivedStatus,
				reviewerName,
				reasonForThisReject ?? undefined
			);

			if (!statusResult.ok) {
				setError(
					`บันทึกสถานะครัวเรือนไปเซิร์ฟเวอร์ไม่สำเร็จ: ${statusResult.error} (บันทึกในเครื่องไว้แล้ว จะลองใหม่เมื่อซิงก์ครั้งถัดไป)`
				);
			} else if (statusResult.data) {
				await saveReviewDecision(statusResult.data);
			}
		}

		setBusyMemberId(null);
		if (status === "rejected") setRejectReason("");
		if (derivedStatus !== "pending_review") goBack();
	};

	const householdTitle = `ครัวเรือนของ ${surveyorFullName(household.surveyor) || "(ไม่ระบุผู้สำรวจ)"}`;

	return (
		<div className="flex h-full flex-col bg-ink-50">
			<WizardHeader
				backTo="/approve"
				subtitle={`${household.members.length} คนในครัวเรือน · ${canDecide ? "ตรวจสอบและอนุมัติ" : "ดู/แก้ไขข้อมูล"}`}
				title={householdTitle}
			/>
			<div className="flex-1 overflow-y-auto px-4 py-4 tablet:px-8 tablet:py-6">
				<div className="flex flex-col gap-4 tablet:mx-auto tablet:max-w-xl">
					<div className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-3 shadow-card">
						<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-tint">
							<HouseIcon className="h-[18px] w-[18px] text-primary" />
						</div>
						<div className="min-w-0">
							<div className="truncate text-[0.8125rem] font-bold text-ink-900">
								{household.addressText || "ยังไม่ระบุที่อยู่"}
							</div>
							<div className="truncate text-[0.71875rem] text-ink-400">
								{household.members.length} คนกลุ่มเปราะบางในครัวเรือน
							</div>
						</div>
					</div>

					<InsetList caption="ที่อยู่">
						<InsetListRow
							chevron
							last
							subtitle={household.access.landmark || "ไม่มีจุดสังเกต"}
							title={household.addressText || "ยังไม่ระบุที่อยู่"}
							onClick={() => editAt("/survey/pin")}
						/>
					</InsetList>

					<InsetList caption="ลักษณะบ้าน">
						<InsetListRow
							chevron
							last
							title={household.houseStructure || "ยังไม่ระบุลักษณะบ้าน"}
							onClick={() => editAt("/survey/house-type")}
						/>
					</InsetList>

					<InsetList caption="ถุงยังชีพ">
						<InsetListRow
							chevron
							last
							title={household.goBagStatus || "ยังไม่ระบุสถานะถุงยังชีพ"}
							onClick={() => editAt("/survey/go-bag")}
						/>
					</InsetList>

					<InsetList caption="ผู้ดูแลครัวเรือน">
						<InsetListRow
							chevron
							last
							title={householdCaregiverNames(household)}
							onClick={() => editAt("/survey/caregivers")}
						/>
					</InsetList>

					<div>
						<div className="mb-1.5 px-1 text-[0.6875rem] font-semibold tracking-wide text-ink-400 uppercase">
							สมาชิกกลุ่มเปราะบางในครัวเรือน ({household.members.length})
						</div>
						<div className="flex flex-col gap-2.5">
							{household.members.map((m, i) => {
								const decision =
									household.review.sectionStatus[memberSectionKey(m.memberId)] ??
									"pending";

								return (
									<div
										key={m.memberId}
										className="rounded-xl bg-white p-3.5 shadow-card"
									>
										<Clay
											as="button"
											className="flex min-w-0 items-center gap-2.5 text-left"
											level="flat"
											radius="xs"
											slotClassName="mb-2.5 w-full"
											onClick={() => editAt("/survey/member/1/info", i)}
										>
											<RiskDot level={m.riskLevel} />
											<div className="min-w-0 flex-1">
												<div className="truncate text-[0.8125rem] font-semibold text-ink-900">
													สมาชิกคนที่ {i + 1}:{" "}
													{memberFullName(m) || "(ไม่ระบุชื่อ)"}
												</div>
												<div className="truncate text-[0.6875rem] text-ink-400">
													สิทธิ: {m.insuranceType || "—"}
												</div>
											</div>
											<span
												className={`shrink-0 rounded-full px-2 py-0.5 text-[0.65625rem] font-bold ${
													decision === "approved"
														? "bg-success-bg text-success"
														: decision === "rejected"
															? "bg-danger-bg text-danger"
															: "bg-pending-bg text-pending-text"
												}`}
											>
												{decision === "approved"
													? "อนุมัติแล้ว"
													: decision === "rejected"
														? "ตีกลับแล้ว"
														: "รอตัดสินใจ"}
											</span>
										</Clay>
										{canDecide && (
											<div className="flex gap-2">
												<Button
													className="text-danger-ink!"
													disabled={busyMemberId === m.memberId}
													slotClassName="flex-1"
													variant="secondary"
													onClick={() =>
														rejectMember(m.memberId, memberFullName(m))
													}
												>
													ตีกลับ
												</Button>
												<Button
													disabled={busyMemberId === m.memberId}
													slotClassName="flex-1"
													onClick={() =>
														decideMember(m.memberId, "approved")
													}
												>
													อนุมัติ
												</Button>
											</div>
										)}
									</div>
								);
							})}
						</div>
						<Button
							slotClassName="mt-2.5 w-full"
							variant="secondary"
							onClick={() =>
								editAt(
									"/survey/member/1/info",
									household.members.length ? household.members.length - 1 : 0
								)
							}
						>
							+ แก้ไข/เพิ่มสมาชิกในครัวเรือนนี้
						</Button>
					</div>

					{/* Reject-reason box and any error feed only make sense next to
              the approve/reject buttons above — a surveyor viewing their
              own household read-only gets neither. */}
					{canDecide && (
						<div>
							<Textarea
								placeholder="เหตุผลการตีกลับ (ถ้ามี) กรอกก่อนกดตีกลับสมาชิกคนที่ต้องการ"
								rows={2}
								value={rejectReason}
								onChange={(e) => setRejectReason(e.target.value)}
							/>
							{error && (
								<div className="mt-2 text-[0.71875rem] text-danger">{error}</div>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
