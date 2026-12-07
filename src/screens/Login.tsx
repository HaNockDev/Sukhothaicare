import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput } from "../components/FormPrimitives";
import { getProfile, isApproved, login } from "../lib/authProfile";

/**
 * App entry point. This is the very first screen on a fresh device/browser
 * (see RequireApprovedSurveyor — it checks login before registration), so
 * it's deliberately a "welcome" style iOS screen: logo/name centered, one
 * phone field, one primary action, registration as a secondary link below —
 * not the registration form itself.
 *
 * There's still no real backend auth API (see lib/authProfile.ts), so
 * "logging in" here means: does a local profile exist whose phone number
 * matches what was typed?
 *   - no profile at all, or phone doesn't match -> error, points to Register
 *   - profile matches but pending/rejected       -> send to /register,
 *     which shows the right status screen (no session is started — they
 *     aren't an approved surveyor yet)
 *   - profile matches and is approved            -> start the session and
 *     go to the app
 */
export default function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9) {
      setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ");
      return;
    }
    const profile = getProfile();
    if (!profile || profile.phone.replace(/\D/g, "") !== digits) {
      setError("ไม่พบบัญชีผู้ใช้นี้ในเครื่องนี้ กรุณาลงทะเบียนก่อนใช้งาน");
      return;
    }
    if (isApproved(profile)) {
      login();
      navigate("/");
      return;
    }
    // pending_approval / rejected — Register.tsx shows the right screen.
    navigate("/register");
  };

  return (
    <div className="h-full flex flex-col items-center justify-center bg-ink-50 px-6">
      <div className="w-full max-w-xs tablet:max-w-sm">
        <div className="flex flex-col items-center mb-9">
          <div className="w-16 h-16 rounded-2xl bg-brand flex items-center justify-center text-white text-2xl font-bold mb-3.5">
            S
          </div>
          <div className="text-[26px] font-bold text-ink-900 tracking-tight">Sukhothaicare</div>
          <div className="text-[13px] text-ink-400 mt-0.5">กลุ่มเปราะบาง</div>
        </div>

        <div className="flex flex-col gap-1.5 mb-2">
          <div className="text-[13px] font-bold text-ink-900">เบอร์โทรศัพท์</div>
          <PhoneInput value={phone} onChange={setPhone} />
        </div>

        {error && <div className="text-[12px] text-danger mb-2">{error}</div>}

        <button
          onClick={submit}
          className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold mt-3"
        >
          เข้าสู่ระบบ
        </button>

        <div className="flex items-center justify-center gap-1.5 mt-5 text-[13px]">
          <span className="text-ink-400">ยังไม่มีบัญชี?</span>
          <button onClick={() => navigate("/register")} className="text-primary font-bold">
            ลงทะเบียน
          </button>
        </div>
      </div>
    </div>
  );
}
