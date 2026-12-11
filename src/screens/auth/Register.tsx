import type { SurveyorRole } from "@/types/surveyor";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Section } from "@/components/form/Section";
import { TextInput } from "@/components/form/TextInput";
import { PhoneInput } from "@/components/form/PhoneInput";
import { RadioCardGroup } from "@/components/form/RadioCardGroup";
import { PillGroup } from "@/components/form/PillGroup";
import { PasswordInput } from "@/components/form/PasswordInput";
import { ThaiAddressPicker } from "@/components/form/ThaiAddressPicker";
import { SURVEYOR_ROLES } from "@/utils/roles";
import { NAME_PREFIXES, type NamePrefix } from "@/utils/namePrefixes";
import { findSubdistrict } from "@/utils/thaiAddress";
import { getProfile, clearProfile, type SurveyorProfile } from "@/services/authProfile";
import { register, updateProfile } from "@/services/auth";
import { confirmAndLogout } from "@/services/logoutFlow";

/**
 * Register / account-status screen. One route (/register), three views
 * depending on the cached profile (services/authProfile.ts, last synced from
 * the real backend by services/auth.ts):
 *   1. no profile yet            -> registration form
 *   2. profile, pending_approval -> "รอการอนุมัติ" status screen
 *   3. profile, approved         -> read-only profile ("my account"),
 *                                   reachable later from the sidebar/header
 *                                   even after the surveyor is let in
 *
 * This is separate from /login (Login.tsx): registering/being-approved and
 * being-logged-in are two different things (see RequireApprovedSurveyor).
 * "เข้าสู่แอป" here just enters the app (a session already exists if this
 * view is showing); "ออกจากระบบ" ends the session only, keeping the
 * profile so the same phone number can log back in from /login later.
 *
 * Views 1 and 2 (form + pending/rejected status) both get a back button to
 * /login: someone who opened Register by mistake, or wants to stop mid-way
 * through filling the form, needs a way out that isn't "fill it in anyway"
 * or "close the browser tab". The approved view doesn't need one — it
 * already has "ออกจากระบบ".
 *
 * Approval itself now happens on the real backend (an admin/reviewer
 * account calling POST /admin/surveyors/:id/approve — see
 * sukhothaicare-backend's README), not in this app, so the pending screen
 * has no "approve it yourself" control anymore — just a way to check again
 * via /login once the surveyor is told they've been approved.
 */
export default function Register() {
	const navigate = useNavigate();
	const [profile, setProfile] = useState<SurveyorProfile | null>(() => getProfile());

	const [prefix, setPrefix] = useState<NamePrefix | null>(null);
	const [prefixOtherText, setPrefixOtherText] = useState("");
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [phone, setPhone] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [passwordConfirm, setPasswordConfirm] = useState("");
	const [lineId, setLineId] = useState("");
	const [addressText, setAddressText] = useState("");
	const [provinceCode, setProvinceCode] = useState<string | null>(null);
	const [districtCode, setDistrictCode] = useState<string | null>(null);
	const [subdistrictCode, setSubdistrictCode] = useState<string | null>(null);
	const [postalCode, setPostalCode] = useState("");
	const [role, setRole] = useState<SurveyorRole | null>(null);
	const [roleOtherText, setRoleOtherText] = useState("");
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	// "บัญชีของฉัน" edit mode — separate state from the registration-form
	// fields above (those start empty; these start from the real profile),
	// populated only when "แก้ไข" is pressed so the read-only view above
	// doesn't need placeholder state on every render.
	const [editing, setEditing] = useState(false);
	const [editPrefix, setEditPrefix] = useState<NamePrefix | null>(null);
	const [editPrefixOtherText, setEditPrefixOtherText] = useState("");
	const [editFirstName, setEditFirstName] = useState("");
	const [editLastName, setEditLastName] = useState("");
	const [editLineId, setEditLineId] = useState("");
	const [editAddressText, setEditAddressText] = useState("");
	const [editProvinceCode, setEditProvinceCode] = useState<string | null>(null);
	const [editDistrictCode, setEditDistrictCode] = useState<string | null>(null);
	const [editSubdistrictCode, setEditSubdistrictCode] = useState<string | null>(null);
	const [editPostalCode, setEditPostalCode] = useState("");
	const [editRole, setEditRole] = useState<SurveyorRole | null>(null);
	const [editRoleOtherText, setEditRoleOtherText] = useState("");
	const [editError, setEditError] = useState<string | null>(null);
	const [editBusy, setEditBusy] = useState(false);

	const startEditing = (p: SurveyorProfile) => {
		setEditPrefix(p.prefix);
		setEditPrefixOtherText(p.prefixOtherText);
		setEditFirstName(p.firstName);
		setEditLastName(p.lastName);
		setEditLineId(p.lineId);
		setEditAddressText(p.addressText);
		setEditProvinceCode(p.provinceCode);
		setEditDistrictCode(p.districtCode);
		setEditSubdistrictCode(p.subdistrictCode);
		setEditPostalCode(p.postalCode);
		setEditRole(p.role);
		setEditRoleOtherText(p.roleOtherText);
		setEditError(null);
		setEditing(true);
	};

	const saveProfileEdit = async () => {
		if (!editPrefix || !editFirstName.trim() || !editLastName.trim() || !editRole) {
			setEditError("กรุณากรอกคำนำหน้าชื่อ ชื่อ นามสกุล และเลือกประเภทผู้สำรวจให้ครบ");

			return;
		}
		setEditError(null);
		setEditBusy(true);
		const result = await updateProfile({
			prefix: editPrefix,
			prefixOtherText: editPrefixOtherText,
			firstName: editFirstName.trim(),
			lastName: editLastName.trim(),
			lineId: editLineId,
			addressText: editAddressText,
			provinceCode: editProvinceCode,
			districtCode: editDistrictCode,
			subdistrictCode: editSubdistrictCode,
			postalCode: editPostalCode,
			role: editRole,
			roleOtherText: editRoleOtherText,
		});

		setEditBusy(false);
		if (!result.ok) {
			setEditError(result.error.message || "บันทึกไม่สำเร็จ กรุณาลองใหม่");

			return;
		}
		setProfile(getProfile());
		setEditing(false);
	};

	const submit = async () => {
		if (!prefix || !firstName.trim() || !lastName.trim() || !phone || !role) {
			setError("กรุณากรอกคำนำหน้าชื่อ ชื่อ นามสกุล เบอร์โทร และเลือกประเภทผู้สำรวจให้ครบ");

			return;
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			setError("กรุณากรอกอีเมลให้ถูกต้อง (ใช้สำหรับกู้คืนรหัสผ่านหากลืม)");

			return;
		}
		if (password.length < 8) {
			setError("รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร");

			return;
		}
		if (password !== passwordConfirm) {
			setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");

			return;
		}
		setError(null);
		setBusy(true);
		const result = await register({
			prefix,
			prefixOtherText,
			firstName: firstName.trim(),
			lastName: lastName.trim(),
			phone,
			email: email.trim(),
			password,
			lineId,
			addressText,
			provinceCode,
			districtCode,
			subdistrictCode,
			postalCode,
			role,
			roleOtherText,
		});

		setBusy(false);
		if (!result.ok) {
			setError(result.error.message || "ลงทะเบียนไม่สำเร็จ กรุณาลองใหม่");

			return;
		}
		setProfile(getProfile());
	};

	const startOver = async () => {
		if (!(await confirmAndLogout())) return;
		clearProfile();
		setProfile(null);
		setPrefix(null);
		setPrefixOtherText("");
		setFirstName("");
		setLastName("");
		setPhone("");
		setEmail("");
		setPassword("");
		setPasswordConfirm("");
		setLineId("");
		setAddressText("");
		setProvinceCode(null);
		setDistrictCode(null);
		setSubdistrictCode(null);
		setPostalCode("");
		setRole(null);
		setRoleOtherText("");
	};

	const prefixLabel = (p: SurveyorProfile) =>
		p.prefix === "other"
			? p.prefixOtherText || "อื่น ๆ"
			: (NAME_PREFIXES.find((n) => n.value === p.prefix)?.label ?? "");

	const addressLabel = (p: SurveyorProfile) => {
		const sub = findSubdistrict(p.provinceCode, p.districtCode, p.subdistrictCode);
		const parts = [p.addressText, sub ? `ต.${sub.name}` : null].filter(Boolean);

		return parts.length ? parts.join(" ") : "—";
	};

	// ---- View: approved — "my account" ----
	if (profile?.status === "approved") {
		const roleLabel =
			SURVEYOR_ROLES.find((r) => r.value === profile.role)?.label ?? profile.role;

		// Edit form: everything Step1Surveyor used to let a surveyor correct
		// per-household now lives here instead — fix it once on your own
		// account and every future survey picks it up automatically (see
		// Home.tsx's startNewSurvey). Phone and email aren't editable here —
		// see the PATCH /auth/me route's own comment for why.
		if (editing) {
			return (
				<div className="flex h-full flex-col bg-ink-50">
					<div className="flex-shrink-0 border-b border-ink-100 bg-white px-4 pb-3 pt-4 tablet:px-8">
						<div className="text-[22px] font-bold tracking-tight text-ink-900">
							แก้ไขข้อมูลส่วนตัว
						</div>
					</div>
					<div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 tablet:px-8 tablet:py-6">
						<div className="flex flex-col gap-4 tablet:mx-auto tablet:max-w-xl">
							<Section required title="คำนำหน้าชื่อ">
								<PillGroup
									options={NAME_PREFIXES}
									value={editPrefix}
									onChange={setEditPrefix}
								/>
								{editPrefix === "other" && (
									<div className="mt-2">
										<TextInput
											placeholder="ระบุคำนำหน้าชื่อ"
											value={editPrefixOtherText}
											onChange={setEditPrefixOtherText}
										/>
									</div>
								)}
							</Section>

							<div className="grid grid-cols-2 gap-3">
								<Section required title="ชื่อ">
									<TextInput
										placeholder="ชื่อ"
										value={editFirstName}
										onChange={setEditFirstName}
									/>
								</Section>
								<Section required title="นามสกุล">
									<TextInput
										placeholder="นามสกุล"
										value={editLastName}
										onChange={setEditLastName}
									/>
								</Section>
							</div>

							<Section
								hint="แก้ไขเบอร์โทรไม่ได้ที่นี่ เพราะใช้เป็นบัญชีเข้าสู่ระบบ — ติดต่อแอดมินหากต้องเปลี่ยน"
								title="เบอร์โทรศัพท์"
							>
								<TextInput
									disabled
									value={profile.phone}
									onChange={() => undefined}
								/>
							</Section>

							<Section title="LINE ID">
								<TextInput
									placeholder="ถ้ามี"
									value={editLineId}
									onChange={setEditLineId}
								/>
							</Section>

							<Section title="ที่อยู่ (บ้านเลขที่ / หมู่ / ถนน / ซอย)">
								<TextInput
									placeholder="เช่น 99/1 หมู่ 3"
									value={editAddressText}
									onChange={setEditAddressText}
								/>
							</Section>

							<ThaiAddressPicker
								districtCode={editDistrictCode}
								provinceCode={editProvinceCode}
								subdistrictCode={editSubdistrictCode}
								onChange={(next) => {
									setEditProvinceCode(next.provinceCode);
									setEditDistrictCode(next.districtCode);
									setEditSubdistrictCode(next.subdistrictCode);
									setEditPostalCode(next.postalCode);
								}}
							/>
							{editPostalCode && (
								<div className="-mt-2 text-[11px] text-ink-400">
									รหัสไปรษณีย์: {editPostalCode}
								</div>
							)}

							<Section required title="ประเภทผู้สำรวจ">
								<RadioCardGroup
									options={SURVEYOR_ROLES}
									value={editRole}
									onChange={setEditRole}
								/>
								{editRole === "other" && (
									<div className="mt-2">
										<TextInput
											placeholder="ระบุประเภทผู้สำรวจ"
											value={editRoleOtherText}
											onChange={setEditRoleOtherText}
										/>
									</div>
								)}
							</Section>

							{editError && (
								<div className="text-[12px] text-danger">{editError}</div>
							)}
						</div>
					</div>
					<div className="flex-shrink-0 border-t border-ink-100 bg-white px-4 py-3 pb-5 tablet:px-8">
						<div className="flex gap-2.5 tablet:mx-auto tablet:max-w-xl">
							<button
								className="flex-1 rounded-xl border border-ink-100 bg-white py-3 text-[13.5px] font-semibold text-ink-700"
								onClick={() => setEditing(false)}
							>
								ยกเลิก
							</button>
							<button
								className="flex-[2] rounded-xl bg-primary py-3 text-[13.5px] font-bold text-white disabled:opacity-60"
								disabled={editBusy}
								onClick={saveProfileEdit}
							>
								{editBusy ? "กำลังบันทึก..." : "บันทึก"}
							</button>
						</div>
					</div>
				</div>
			);
		}

		return (
			<div className="flex h-full flex-col bg-ink-50">
				<div className="flex flex-shrink-0 items-start justify-between gap-2 border-b border-ink-100 bg-white px-4 pb-3 pt-4 tablet:px-8">
					<div className="text-[28px] font-bold tracking-tight text-ink-900">
						บัญชีของฉัน
					</div>
					<button
						className="mt-1.5 flex-shrink-0 text-[13px] font-bold text-primary"
						onClick={() => startEditing(profile)}
					>
						แก้ไข
					</button>
				</div>
				<div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 tablet:mx-auto tablet:w-full tablet:max-w-xl tablet:px-8">
					<div className="mb-5 flex items-center gap-3">
						<div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
							{profile.firstName.charAt(0)}
						</div>
						<div className="min-w-0">
							<div className="truncate text-[17px] font-bold text-ink-900">
								{prefixLabel(profile)}
								{profile.firstName} {profile.lastName}
							</div>
							<div className="truncate text-[13px] text-ink-400">{roleLabel}</div>
						</div>
					</div>

					{/* iOS "insetGrouped" list: uppercase section label above a white rounded card of divided rows */}
					<div className="mb-1.5 px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-400">
						ข้อมูลติดต่อ
					</div>
					<div className="mb-5 overflow-hidden rounded-xl bg-white shadow-card">
						<Row label="เบอร์โทรศัพท์" value={profile.phone || "—"} />
						<Row label="อีเมล" value={profile.email || "—"} />
						<Row label="LINE ID" value={profile.lineId || "—"} />
						<Row last label="ที่อยู่" value={addressLabel(profile)} />
					</div>

					<button
						className="mb-2.5 w-full rounded-xl bg-primary py-3.5 text-[14px] font-bold text-white"
						onClick={() => navigate("/")}
					>
						เข้าสู่แอป
					</button>
					<button
						className="mb-2.5 w-full rounded-xl border border-ink-200 bg-white py-3 text-[13.5px] font-bold text-ink-700"
						onClick={async () => {
							if (await confirmAndLogout()) navigate("/login");
						}}
					>
						ออกจากระบบ
					</button>
					<button
						className="w-full py-1 text-[12.5px] font-semibold text-danger"
						onClick={startOver}
					>
						ล้างข้อมูลในเครื่องนี้ (ไม่ลบบัญชีจริง)
					</button>
				</div>
			</div>
		);
	}

	// ---- View: pending / rejected — status screen ----
	if (profile) {
		const pending = profile.status === "pending_approval";

		return (
			<div className="flex h-full flex-col bg-ink-50">
				<BackToLoginHeader />
				<div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
					<div
						className={`mb-5 flex h-20 w-20 items-center justify-center rounded-full ${
							pending ? "bg-pending-bg" : "bg-danger-bg"
						}`}
					>
						{pending ? (
							<svg
								fill="none"
								height="34"
								stroke="#92400E"
								strokeWidth="2"
								viewBox="0 0 24 24"
								width="34"
							>
								<circle cx="12" cy="12" r="9" />
								<path d="M12 7v5l3 3" />
							</svg>
						) : (
							<svg
								fill="none"
								height="34"
								stroke="#DC2626"
								strokeWidth="2"
								viewBox="0 0 24 24"
								width="34"
							>
								<path d="M18 6L6 18M6 6l12 12" />
							</svg>
						)}
					</div>
					<div className="mb-1.5 text-[19px] font-bold text-ink-900">
						{pending ? "รอการอนุมัติจากแอดมิน" : "คำขอลงทะเบียนถูกปฏิเสธ"}
					</div>
					<div className="mb-6 max-w-xs text-[13px] text-ink-500">
						{pending
							? `ส่งคำขอลงทะเบียนในนาม ${prefixLabel(profile)}${profile.firstName} ${profile.lastName} แล้ว เมื่อแอดมินอนุมัติ บัญชีจะใช้งานได้ทันที`
							: (profile.rejectReason ?? "กรุณาตรวจสอบข้อมูลและลงทะเบียนใหม่")}
					</div>

					{!pending && (
						<button
							className="mb-8 rounded-xl bg-primary px-5 py-3 text-[13.5px] font-bold text-white"
							onClick={startOver}
						>
							ลงทะเบียนใหม่
						</button>
					)}

					{pending && (
						<button
							className="mb-2 rounded-xl bg-primary px-5 py-3 text-[13.5px] font-bold text-white"
							onClick={() => navigate("/login")}
						>
							ตรวจสอบสถานะอีกครั้ง (เข้าสู่ระบบ)
						</button>
					)}
				</div>
			</div>
		);
	}

	// ---- View: registration form ----
	return (
		<div className="flex h-full flex-col bg-ink-50">
			<BackToLoginHeader />
			<div className="flex-shrink-0 border-b border-ink-100 bg-white px-4 pb-3 pt-3 tablet:px-8">
				{/* Was "ลงทะเบียน อสม." — misleading since the role picker below
            already covers อปพร., ผู้นำชุมชน, นักศึกษา/ผู้ช่วยลงพื้นที่, and อื่น ๆ
            too, not just อสม. "ผู้สำรวจ" (surveyor) is the actual account
            role being registered for, regardless of which job title the
            person picks below. */}
				<div className="text-[28px] font-bold tracking-tight text-ink-900">
					ลงทะเบียนผู้สำรวจ
				</div>
				<div className="mt-0.5 text-[13px] text-ink-400">
					กรอกข้อมูลเพื่อขอสิทธิ์สำรวจครัวเรือนกลุ่มเปราะบาง
				</div>
			</div>
			<div className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 tablet:px-8 tablet:py-6">
				<div className="flex flex-col gap-4 tablet:mx-auto tablet:max-w-xl">
					<Section required title="คำนำหน้าชื่อ">
						<PillGroup options={NAME_PREFIXES} value={prefix} onChange={setPrefix} />
						{prefix === "other" && (
							<div className="mt-2">
								<TextInput
									placeholder="ระบุคำนำหน้าชื่อ"
									value={prefixOtherText}
									onChange={setPrefixOtherText}
								/>
							</div>
						)}
					</Section>

					<div className="grid grid-cols-2 gap-3">
						<Section required title="ชื่อ">
							<TextInput placeholder="ชื่อ" value={firstName} onChange={setFirstName} />
						</Section>
						<Section required title="นามสกุล">
							<TextInput
								placeholder="นามสกุล"
								value={lastName}
								onChange={setLastName}
							/>
						</Section>
					</div>

					<Section required title="เบอร์โทรศัพท์">
						<PhoneInput value={phone} onChange={setPhone} />
					</Section>

					<Section required hint="ใช้สำหรับส่งรหัสกู้คืนบัญชี กรณีลืมรหัสผ่าน" title="อีเมล">
						<TextInput
							placeholder="name@example.com"
							value={email}
							onChange={setEmail}
						/>
					</Section>

					<Section required hint="อย่างน้อย 8 ตัวอักษร" title="รหัสผ่าน">
						<PasswordInput
							placeholder="รหัสผ่าน"
							value={password}
							onChange={setPassword}
						/>
					</Section>

					<Section required title="ยืนยันรหัสผ่าน">
						<PasswordInput
							placeholder="กรอกรหัสผ่านอีกครั้ง"
							value={passwordConfirm}
							onChange={setPasswordConfirm}
						/>
					</Section>

					<Section title="LINE ID">
						<TextInput placeholder="ถ้ามี" value={lineId} onChange={setLineId} />
					</Section>

					<Section title="ที่อยู่ (บ้านเลขที่ / หมู่ / ถนน / ซอย)">
						<TextInput
							placeholder="เช่น 99/1 หมู่ 3"
							value={addressText}
							onChange={setAddressText}
						/>
					</Section>

					<ThaiAddressPicker
						districtCode={districtCode}
						provinceCode={provinceCode}
						subdistrictCode={subdistrictCode}
						onChange={(next) => {
							setProvinceCode(next.provinceCode);
							setDistrictCode(next.districtCode);
							setSubdistrictCode(next.subdistrictCode);
							setPostalCode(next.postalCode);
						}}
					/>
					{postalCode && (
						<div className="-mt-2 text-[11px] text-ink-400">
							รหัสไปรษณีย์: {postalCode}
						</div>
					)}

					<Section required title="ประเภทผู้สำรวจ">
						<RadioCardGroup options={SURVEYOR_ROLES} value={role} onChange={setRole} />
						{role === "other" && (
							<div className="mt-2">
								<TextInput
									placeholder="ระบุประเภทผู้สำรวจ"
									value={roleOtherText}
									onChange={setRoleOtherText}
								/>
							</div>
						)}
					</Section>

					{error && <div className="text-[12px] text-danger">{error}</div>}
				</div>
			</div>
			<div className="flex-shrink-0 border-t border-ink-100 bg-white px-4 py-3 pb-5 tablet:px-8">
				<div className="tablet:mx-auto tablet:max-w-xl">
					<button
						className="w-full rounded-xl bg-primary py-3.5 text-[14px] font-bold text-white disabled:opacity-60"
						disabled={busy}
						onClick={submit}
					>
						{busy ? "กำลังส่งคำขอ..." : "ส่งคำขอลงทะเบียน"}
					</button>
				</div>
			</div>
		</div>
	);
}

/**
 * Deliberately a hardcoded navigate("/login"), not useGoBack(-1): Register
 * is often landed on via a guard redirect (no real "back" history to pop to
 * that wouldn't just redirect here again), and "cancel registration" should
 * always mean "back to the login screen", regardless of how this page was
 * reached.
 */
function BackToLoginHeader() {
	const navigate = useNavigate();

	return (
		<div className="flex-shrink-0 bg-white px-4 pt-3 tablet:px-8">
			<button
				aria-label="ยกเลิกและกลับไปหน้าเข้าสู่ระบบ"
				className="flex items-center gap-1 py-1 text-[13px] font-semibold text-ink-500"
				onClick={() => navigate("/login")}
			>
				<svg
					fill="none"
					height="18"
					stroke="currentColor"
					strokeWidth="2"
					viewBox="0 0 24 24"
					width="18"
				>
					<path d="M15 18l-6-6 6-6" />
				</svg>
				ยกเลิก
			</button>
		</div>
	);
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
	return (
		<div
			className={`flex items-center justify-between gap-3 px-3.5 py-3 ${last ? "" : "border-b border-ink-100"}`}
		>
			<span className="text-[13.5px] text-ink-900">{label}</span>
			<span className="truncate text-right text-[13px] text-ink-400">{value}</span>
		</div>
	);
}
