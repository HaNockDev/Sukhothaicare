import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput, TextInput } from "../components/FormPrimitives";
import { login } from "../lib/auth";

/**
 * App entry point. This is the very first screen on a fresh device/browser
 * (see RequireApprovedSurveyor — it checks for a session before checking
 * registration), so it's deliberately a "welcome" style iOS screen: a
 * gradient hero with the logo/name up top, and the actual sign-in form on
 * a plain white card below it so the inputs stay easy to read — phone +
 * password, one primary action, registration as a secondary link.
 *
 * The gradient/glow is identity-only styling (this screen and this screen
 * alone); the brand gold color stays off every interactive control per the
 * design system's own rule (tailwind.config.ts: "brand ... never on
 * buttons") — the submit button is still plain `primary` blue.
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
    <div className="h-full overflow-y-auto bg-gradient-to-br from-[#0B3B74] via-primary to-[#0A6CBF] relative flex flex-col items-center justify-center px-6 py-10">
      {/* Soft decorative glows — identity-only, sit behind everything, never interactive */}
      <div className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-brand/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -right-16 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 right-0 w-56 h-56 rounded-full bg-primary-tint/10 blur-3xl" />

      <div className="relative w-full max-w-xs tablet:max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 rounded-[22px] bg-gradient-to-br from-brand to-[#9C6B12] shadow-lg shadow-black/20 ring-1 ring-white/30 flex items-center justify-center mb-4">
            <svg viewBox="0 0 24 24" className="w-10 h-10" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M3 11.5 12 4l9 7.5"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.5 10v8.5a1 1 0 0 0 1 1H9.5a1 1 0 0 0 1-1V15a1.5 1.5 0 0 1 1.5-1.5v0A1.5 1.5 0 0 1 13.5 15v3.5a1 1 0 0 0 1 1H17.5a1 1 0 0 0 1-1V10"
                stroke="white"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12 8.6c-1.4-1.6-3.9-.6-3.9 1.3 0 1.5 1.8 2.7 3.9 4.4 2.1-1.7 3.9-2.9 3.9-4.4 0-1.9-2.5-2.9-3.9-1.3Z"
                fill="white"
              />
            </svg>
          </div>
          <div className="text-[28px] font-bold text-white tracking-tight drop-shadow-sm">Sukhothaicare</div>
          <div className="text-[13px] text-white/80 mt-1 font-medium">ระบบสำรวจกลุ่มเปราะบาง</div>
        </div>

        <div className="bg-white rounded-[28px] shadow-2xl shadow-black/20 p-6 tablet:p-7">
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
            className="w-full bg-gradient-to-r from-primary to-[#0858A0] text-white rounded-xl py-3.5 text-[14px] font-bold mt-2 shadow-lg shadow-primary/30 disabled:opacity-60 disabled:shadow-none transition-shadow"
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
    </div>
  );
}
