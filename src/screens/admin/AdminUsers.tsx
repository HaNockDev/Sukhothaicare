import { useEffect, useState } from "react";
import { X } from "lucide-react";

import { AppShell } from "@/components/layout/AppShell";
import { PageHeader } from "@/components/layout/PageHeader";
import { InsetList, InsetListRow } from "@/components/ui";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { IconButton } from "@/components/ui/IconButton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TextInput } from "@/components/form/TextInput";
import { StatusPill } from "@/components/domain/StatusPill";
import { askConfirm } from "@/stores/confirm";
import { NAME_PREFIXES } from "@/utils/namePrefixes";
import { SURVEYOR_ROLES } from "@/utils/roles";
import {
	fetchSurveyors,
	approveSurveyor,
	rejectSurveyor,
	resetSurveyorPassword,
	type AdminSurveyor,
} from "@/services/api";

const TABS: { key: AdminSurveyor["status"]; label: string }[] = [
	{ key: "pending_approval", label: "รออนุมัติ" },
	{ key: "approved", label: "อนุมัติแล้ว" },
	{ key: "rejected", label: "ตีกลับ" },
];

function fullName(s: AdminSurveyor): string {
	const prefix = NAME_PREFIXES.find((p) => p.value === s.prefix)?.label ?? s.prefixOtherText;

	return `${prefix} ${s.firstName} ${s.lastName}`.trim();
}

function roleLabel(s: AdminSurveyor): string {
	return SURVEYOR_ROLES.find((r) => r.value === s.role)?.label ?? s.roleOtherText ?? s.role;
}

/**
 * The missing piece flagged during testing: until now, approving a new
 * อสม./อปพร. registration meant a reviewer calling the backend's
 * POST /admin/surveyors/:id/approve directly (curl/Postman) — there was no
 * screen for it. This is that screen: reviewer-only (see RequireReviewer),
 * three tabs mirroring the backend's `status` filter (GET
 * /admin/surveyors?status=...), one row per account with its full
 * registration details and the actions the backend exposes for it
 * (approve/reject with a reason/reset password). Everything here is a
 * direct, thin wrapper around sukhothaicare-backend's routes/admin.ts —
 * there's no separate "admin data model", just the same User documents
 * every other part of the app already works with.
 */
export default function AdminUsers() {
	const [tab, setTab] = useState<AdminSurveyor["status"]>("pending_approval");
	const [items, setItems] = useState<AdminSurveyor[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [busyId, setBusyId] = useState<string | null>(null);
	const [rejecting, setRejecting] = useState<AdminSurveyor | null>(null);
	const [rejectReason, setRejectReason] = useState("");
	const [banner, setBanner] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

	const load = async (status: AdminSurveyor["status"]) => {
		setLoading(true);
		setLoadError(null);
		const res = await fetchSurveyors(status);

		setLoading(false);
		if (!res.ok) {
			setLoadError(res.error);
			setItems([]);

			return;
		}
		setItems(res.data.surveyors);
	};

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- load() fetches then sets state; runs once per tab change, as before
		load(tab);
	}, [tab]);

	const doApprove = async (s: AdminSurveyor) => {
		setBusyId(s.userId);
		const res = await approveSurveyor(s.userId);

		setBusyId(null);
		if (!res.ok) {
			setBanner({ kind: "error", text: res.error });

			return;
		}
		setBanner({ kind: "ok", text: `อนุมัติ ${fullName(s)} แล้ว` });
		setItems((cur) => cur.filter((i) => i.userId !== s.userId));
	};

	const doReject = async (s: AdminSurveyor) => {
		setBusyId(s.userId);
		const res = await rejectSurveyor(s.userId, rejectReason.trim() || undefined);

		setBusyId(null);
		if (!res.ok) {
			setBanner({ kind: "error", text: res.error });

			return;
		}
		setBanner({ kind: "ok", text: `ตีกลับคำขอของ ${fullName(s)} แล้ว` });
		setItems((cur) => cur.filter((i) => i.userId !== s.userId));
	};

	const doResetPassword = async (s: AdminSurveyor) => {
		const confirmed = await askConfirm({
			title: "รีเซ็ตรหัสผ่าน",
			message: `รหัสผ่านเดิมของ ${fullName(s)} จะใช้ไม่ได้ และต้องเข้าสู่ระบบใหม่ทุกเครื่อง`,
			confirmLabel: "รีเซ็ตรหัสผ่าน",
			tone: "danger",
		});

		if (!confirmed) return;
		setBusyId(s.userId);
		const res = await resetSurveyorPassword(s.userId);

		setBusyId(null);
		if (!res.ok) {
			setBanner({ kind: "error", text: res.error });

			return;
		}
		setBanner({
			kind: "ok",
			text: `รหัสผ่านชั่วคราวของ ${fullName(s)}: ${res.data.temporaryPassword} — แจ้งให้เจ้าของบัญชีทราบด้วยช่องทางที่ไว้ใจได้ (โทร/พบตัว) แล้วให้เปลี่ยนรหัสผ่านทันทีที่เข้าระบบได้`,
		});
	};

	return (
		<AppShell active="admin">
			<div className="flex min-h-0 flex-1 flex-col bg-ink-50">
				<PageHeader subtitle="คำขอลงทะเบียน อสม./อปพร." title="อนุมัติผู้ใช้งาน" />

				<div className="shrink-0 px-4 pt-3 tablet:mx-auto tablet:w-full tablet:max-w-2xl tablet:px-8">
					<SegmentedControl
						label="สถานะผู้ใช้งาน"
						options={TABS.map((t) => ({ value: t.key, label: t.label }))}
						value={tab}
						onChange={setTab}
					/>

					{banner && (
						<div
							className={`mt-3 flex items-start justify-between gap-2 rounded-xl p-3 text-[0.75rem] ${
								banner.kind === "ok"
									? "bg-success-bg text-success"
									: "bg-danger-bg text-danger"
							}`}
						>
							<span className="flex-1">{banner.text}</span>
							<IconButton
								className="shrink-0"
								icon={<X size={16} />}
								label="ปิดข้อความ"
								size="md"
								variant="ghost"
								onClick={() => setBanner(null)}
							/>
						</div>
					)}
				</div>

				<div className="flex-1 overflow-y-auto px-4 pt-3 pb-[calc(var(--shell-bottom)+0.75rem)] tablet:mx-auto tablet:w-full tablet:max-w-2xl tablet:px-8">
					{loading ? (
						<div className="mt-10 text-center text-[0.78125rem] text-ink-400">
							กำลังโหลด...
						</div>
					) : loadError ? (
						<div className="mt-10 text-center text-[0.78125rem] text-danger">
							โหลดรายชื่อไม่สำเร็จ: {loadError}
							<Button
								className="mx-auto mt-2"
								variant="ghost"
								onClick={() => load(tab)}
							>
								ลองใหม่
							</Button>
						</div>
					) : items.length === 0 ? (
						<div className="mt-10 text-center text-[0.78125rem] text-ink-400">
							ไม่มีรายการในสถานะนี้
						</div>
					) : (
						<InsetList>
							{items.map((s, i) => (
								<div
									key={s.userId}
									className={
										i === items.length - 1 ? "" : "border-b border-ink-100"
									}
								>
									<InsetListRow
										last
										subtitle={`${s.phone} · ${roleLabel(s)}`}
										title={fullName(s)}
										trailing={<StatusPill status={s.status} />}
									/>
									<div className="-mt-1 flex flex-col gap-2 px-3.5 pb-3">
										<div className="text-[0.71875rem] text-ink-400">
											อีเมล: {s.email || "—"}{" "}
											{s.lineId && `· LINE: ${s.lineId}`}
										</div>
										{s.status === "rejected" && s.rejectReason && (
											<div className="text-[0.71875rem] text-danger">
												เหตุผลที่ตีกลับ: {s.rejectReason}
											</div>
										)}

										<div className="flex flex-wrap gap-2">
											{tab === "pending_approval" && (
												<Button
													disabled={busyId === s.userId}
													slotClassName="flex-1"
													onClick={() => doApprove(s)}
												>
													{busyId === s.userId ? "กำลังบันทึก..." : "อนุมัติ"}
												</Button>
											)}
											{tab !== "rejected" && (
												<Button
													className="text-danger-ink!"
													disabled={busyId === s.userId}
													slotClassName="flex-1"
													variant="secondary"
													onClick={() => setRejecting(s)}
												>
													ตีกลับ
												</Button>
											)}
											{tab === "approved" && (
												<Button
													disabled={busyId === s.userId}
													slotClassName="flex-1"
													variant="secondary"
													onClick={() => doResetPassword(s)}
												>
													{busyId === s.userId
														? "กำลังสร้าง..."
														: "รีเซ็ตรหัสผ่าน"}
												</Button>
											)}
										</div>
									</div>
								</div>
							))}
						</InsetList>
					)}
				</div>
			</div>
			{rejecting && (
				<ConfirmSheet
					open
					confirmLabel="ตีกลับ"
					message={`คำขอลงทะเบียนของ ${fullName(rejecting)} จะถูกตีกลับ`}
					title="ตีกลับผู้ใช้"
					tone="danger"
					onClose={() => {
						setRejecting(null);
						setRejectReason("");
					}}
					onConfirm={() => doReject(rejecting)}
				>
					<TextInput
						placeholder="เหตุผลที่ตีกลับ (ไม่บังคับ)"
						value={rejectReason}
						onChange={setRejectReason}
					/>
				</ConfirmSheet>
			)}
		</AppShell>
	);
}
