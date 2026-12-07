import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput, TextInput } from "../components/FormPrimitives";
import { login } from "../lib/auth";

/**
 * App entry point. This is the very first screen on a fresh device/browser
 * (see RequireApprovedSurveyor — it checks for a session before checking
 * registration), so it's deliberately a "welcome" style iOS screen:
 * logo/name centered, phone + password, one primary action, registration
 * as a secondary link below — not the registration form itself.
 *
 * Calls the real backend (lib/auth.ts -> POST /auth/login):
 *   - wrong phone/password                -> generic error (backend
 *     doesn't say which one was wrong, so a guesser can't tell)
 *   - correct, but not yet approved        -> no tokens issued; go to
 *     /register, which shows the right pending/rejected status screen
 *   - correct and approved                 -> tokens stored, go to the app
 */
export default function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 9) {
      setError("กรุณากรอกเบอร์โทรศัพท์ให้ครบ");
      return;
    }
    if (!password) {
      setError("กรุณากรอกรหัสผ่าน");
      return;
    }
    setError(null);
    setBusy(true);
    const result = await login(phone, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error.message || "เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่");
      return;
    }
    if (result.approved) {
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

        <div className="flex flex-col gap-1.5 mb-3">
          <div className="text-[13px] font-bold text-ink-900">เบอร์โทรศัพท์</div>
          <PhoneInput value={phone} onChange={setPhone} />
        </div>

        <div className="flex flex-col gap-1.5 mb-2">
          <div className="text-[13px] font-bold text-ink-900">รหัสผ่าน</div>
          <TextInput value={password} onChange={setPassword} placeholder="รหัสผ่าน" type="password" />
        </div>

        <div className="flex justify-end mb-1">
          <button onClick={() => navigate("/forgot-password")} className="text-primary text-[12.5px] font-semibold">
            ลืมรหัสผ่าน?
          </button>
        </div>

        {error && <div className="text-[12px] text-danger mb-2">{error}</div>}

        <button
          onClick={submit}
          disabled={busy}
          className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold mt-2 disabled:opacity-60"
        >
          {busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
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
