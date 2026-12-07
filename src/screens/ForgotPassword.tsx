import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput, TextInput } from "../components/FormPrimitives";
import { forgotPassword, resetPassword } from "../lib/auth";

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
    <div className="h-full flex flex-col items-center justify-center bg-ink-50 px-6">
      <div className="w-full max-w-xs tablet:max-w-sm">
        <div className="text-[19px] font-bold text-ink-900 mb-1">ลืมรหัสผ่าน</div>
        <div className="text-[13px] text-ink-400 mb-5">
          {step === "phone" ? "กรอกเบอร์โทรศัพท์ที่ใช้ลงทะเบียน" : "กรอกรหัสที่ได้รับทางอีเมล และตั้งรหัสผ่านใหม่"}
        </div>

        {notice && <div className="text-[12px] text-ink-600 bg-white border border-ink-100 rounded-xl p-3 mb-3">{notice}</div>}
        {error && <div className="text-[12px] text-danger mb-2">{error}</div>}

        {step === "phone" ? (
          <>
            <div className="flex flex-col gap-1.5 mb-4">
              <div className="text-[13px] font-bold text-ink-900">เบอร์โทรศัพท์</div>
              <PhoneInput value={phone} onChange={setPhone} />
            </div>
            <button
              onClick={submitPhone}
              disabled={busy}
              className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold disabled:opacity-60"
            >
              {busy ? "กำลังส่ง..." : "ส่งรหัสไปยังอีเมล"}
            </button>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1.5 mb-3">
              <div className="text-[13px] font-bold text-ink-900">รหัส 6 หลักจากอีเมล</div>
              <TextInput value={code} onChange={setCode} placeholder="000000" />
            </div>
            <div className="flex flex-col gap-1.5 mb-3">
              <div className="text-[13px] font-bold text-ink-900">รหัสผ่านใหม่</div>
              <TextInput value={newPassword} onChange={setNewPassword} placeholder="อย่างน้อย 8 ตัวอักษร" type="password" />
            </div>
            <div className="flex flex-col gap-1.5 mb-4">
              <div className="text-[13px] font-bold text-ink-900">ยืนยันรหัสผ่านใหม่</div>
              <TextInput value={newPasswordConfirm} onChange={setNewPasswordConfirm} placeholder="กรอกอีกครั้ง" type="password" />
            </div>
            <button
              onClick={submitReset}
              disabled={busy}
              className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold disabled:opacity-60"
            >
              {busy ? "กำลังบันทึก..." : "ตั้งรหัสผ่านใหม่"}
            </button>
          </>
        )}

        <div className="flex items-center justify-center mt-5 text-[13px]">
          <button onClick={() => navigate("/login")} className="text-primary font-bold">
            กลับไปหน้าเข้าสู่ระบบ
          </button>
        </div>
      </div>
    </div>
  );
}
