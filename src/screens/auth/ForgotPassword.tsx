import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { PhoneInput } from "@/components/form/PhoneInput";
import { TextInput } from "@/components/form/TextInput";
import { PasswordInput } from "@/components/form/PasswordInput";
import { forgotPassword, resetPassword } from "@/services/auth";

/**
 * Two-step "ลืมรหัสผ่าน" flow against the real backend (see
 * sukhothaicare-backend README's "Auth" section):
 *   1. phone -> POST /auth/forgot-password. Always shows the same "if this
 *      number has an account, check your email" message, success or not —
 *      the backend is deliberately silent about whether the phone is
 *      registered, so this screen can't be used to find out either.
 *   2. 6-digit code (emailed) + new password -> POST /auth/reset-password.
 *      Wrong/expired code and "no such phone" both come back as the same
 *      generic error from the backend, for the same anti-enumeration
 *      reason — shown as-is rather than guessed at.
 *
 * No SMS/OTP budget and LINE Notify is discontinued, so email is the only
 * channel here — if a surveyor can't access their email, the admin-assisted
 * reset (an admin/reviewer resetting their password directly) is the
 * fallback, outside this app.
 */
export default function ForgotPassword() {
	const navigate = useNavigate();
	const [step, setStep] = useState<"phone" | "reset">("phone");
	const [phone, setPhone] = useState("");
	const [code, setCode] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [newPasswordConfirm, setNewPasswordConfirm] = useState("");
	const [notice, setNotice] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	const submitPhone = async () => {
		const digits = phone.replace(/\D/g, "");

		if (digits.length < 9) {
			setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ");

			return;
		}
		setError(null);
		setBusy(true);
		await forgotPassword(phone);
		setBusy(false);
		setNotice("หากเบอร์นี้มีบัญชีอยู่ในระบบ จะมีรหัส 6 หลักถูกส่งไปที่อีเมลที่ลงทะเบียนไว้ (หมดอายุใน 15 นาที)");
		setStep("reset");
	};

	const submitReset = async () => {
		if (!/^\d{6}$/.test(code.trim())) {
			setError("กรุณากรอกรหัส 6 หลักจากอีเมล");

			return;
		}
		if (newPassword.length < 8) {
			setError("รหัสผ่านใหม่ต้องมีอย่างน้อย 8 ตัวอักษร");

			return;
		}
		if (newPassword !== newPasswordConfirm) {
			setError("รหัสผ่านทั้งสองช่องไม่ตรงกัน");

			return;
		}
		setError(null);
		setBusy(true);
		const result = await resetPassword(phone, code.trim(), newPassword);

		setBusy(false);
		if (!result.ok) {
			setError(result.error.message || "เปลี่ยนรหัสผ่านไม่สำเร็จ รหัสอาจไม่ถูกต้องหรือหมดอายุ");

			return;
		}
		navigate("/login");
	};

	return (
		<div className="flex h-full flex-col items-center justify-center bg-ink-50 px-6">
			<div className="w-full max-w-xs tablet:max-w-sm">
				<div className="mb-1 text-[1.1875rem] font-bold text-ink-900">ลืมรหัสผ่าน</div>
				<div className="mb-5 text-[0.8125rem] text-ink-400">
					{step === "phone"
						? "กรอกเบอร์โทรศัพท์ที่ใช้ลงทะเบียน"
						: "กรอกรหัสที่ได้รับทางอีเมล และตั้งรหัสผ่านใหม่"}
				</div>

				{notice && (
					<div className="text-ink-600 mb-3 rounded-xl border border-ink-100 bg-white p-3 text-[0.75rem]">
						{notice}
					</div>
				)}
				{error && <div className="mb-2 text-[0.75rem] text-danger">{error}</div>}

				{step === "phone" ? (
					<>
						<div className="mb-4 flex flex-col gap-1.5">
							<div className="text-[0.8125rem] font-bold text-ink-900">
								เบอร์โทรศัพท์
							</div>
							<PhoneInput value={phone} onChange={setPhone} />
						</div>
						<button
							className="w-full rounded-xl bg-primary py-3.5 text-[0.875rem] font-bold text-white disabled:opacity-60"
							disabled={busy}
							onClick={submitPhone}
						>
							{busy ? "กำลังส่ง..." : "ส่งรหัสไปยังอีเมล"}
						</button>
					</>
				) : (
					<>
						<div className="mb-3 flex flex-col gap-1.5">
							<div className="text-[0.8125rem] font-bold text-ink-900">
								รหัส 6 หลักจากอีเมล
							</div>
							<TextInput placeholder="000000" value={code} onChange={setCode} />
						</div>
						<div className="mb-3 flex flex-col gap-1.5">
							<div className="text-[0.8125rem] font-bold text-ink-900">รหัสผ่านใหม่</div>
							<PasswordInput
								placeholder="อย่างน้อย 8 ตัวอักษร"
								value={newPassword}
								onChange={setNewPassword}
							/>
						</div>
						<div className="mb-4 flex flex-col gap-1.5">
							<div className="text-[0.8125rem] font-bold text-ink-900">
								ยืนยันรหัสผ่านใหม่
							</div>
							<PasswordInput
								placeholder="กรอกอีกครั้ง"
								value={newPasswordConfirm}
								onChange={setNewPasswordConfirm}
							/>
						</div>
						<button
							className="w-full rounded-xl bg-primary py-3.5 text-[0.875rem] font-bold text-white disabled:opacity-60"
							disabled={busy}
							onClick={submitReset}
						>
							{busy ? "กำลังบันทึก..." : "ตั้งรหัสผ่านใหม่"}
						</button>
					</>
				)}

				<div className="mt-5 flex items-center justify-center text-[0.8125rem]">
					<button className="font-bold text-primary" onClick={() => navigate("/login")}>
						กลับไปหน้าเข้าสู่ระบบ
					</button>
				</div>
			</div>
		</div>
	);
}
