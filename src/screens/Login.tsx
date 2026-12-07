import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput, TextInput } from "../components/FormPrimitives";
import loginLogo from "../assets/login-logo.jpg";
import { login } from "../lib/auth";

/**
 * App entry point. This is the very first screen on a fresh device/browser
 * (see RequireApprovedSurveyor — it checks for a session before checking
 * registration), so it's deliberately a "welcome" style screen: a wave-cut
 * colored hero up top (logo + app name) and the actual sign-in form on a
 * plain white sheet below, so the inputs stay easy to read — phone +
 * password, one primary action, registration as a secondary link.
 *
 * The hero/wave layout and the pill-shaped fields and button are modeled
 * on a reference mobile login screen the user sent (gradient hero, wave
 * divider, rounded-full inputs and button). The logo itself is the exact
 * image the user supplied — not redrawn or modified — per their explicit
 * "use the logo I gave you, don't change it" instruction. The submit
 * button stays `primary` blue, never the brand gold, per the design
 * system's own rule (tailwind.config.ts: "brand ... never on buttons").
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
    <div className="h-full overflow-y-auto bg-white">
      {/* Hero: wave-cut, warm teal-to-blue gradient */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1F8A76] via-[#1C7FA0] to-primary pt-12 pb-24">
        <div className="pointer-events-none absolute -top-10 -left-14 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute top-6 right-0 w-40 h-40 rounded-full bg-brand/20 blur-2xl" />

        <div className="relative flex flex-col items-center px-6">
          <img
            src={loginLogo}
            alt="Sukhothaicare"
            className="w-32 h-32 tablet:w-36 tablet:h-36 rounded-[28px] shadow-xl object-cover"
          />
          <div className="text-[26px] font-bold text-white tracking-tight drop-shadow-sm mt-3">Sukhothaicare</div>
          <div className="text-[13px] text-white/85 mt-0.5 font-medium">ระบบสำรวจกลุ่มเปราะบาง</div>
        </div>

        {/* single bold wave divider into the white sheet below, per the reference layout */}
        <svg
          className="absolute -bottom-px left-0 w-full h-[80px]"
          viewBox="0 0 440 80"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M0 36 C 110 72, 260 4, 440 34 L440 80 L0 80 Z" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Form sheet */}
      <div className="relative px-6 pb-10 -mt-3">
        <div className="w-full max-w-xs tablet:max-w-sm mx-auto">
          <div className="text-[22px] font-bold text-ink-900 mb-6 text-center">
            <span className="font-normal">ยินดีต้อนรับ</span> กลับ!
          </div>

          <div className="flex flex-col gap-3 mb-1">
            <PhoneInput
              value={phone}
              onChange={setPhone}
              placeholder="เบอร์โทรศัพท์"
              className="w-full box-border bg-ink-50 border border-transparent focus:border-primary rounded-full px-5 py-3.5 text-[13.5px] text-ink-900 outline-none"
            />
            <TextInput
              value={password}
              onChange={setPassword}
              placeholder="รหัสผ่าน"
              type="password"
              className="w-full box-border bg-ink-50 border border-transparent focus:border-primary rounded-full px-5 py-3.5 text-[13.5px] text-ink-900 outline-none"
            />
          </div>

          <div className="flex justify-end mb-1 mt-2">
            <button onClick={() => navigate("/forgot-password")} className="text-primary text-[12.5px] font-semibold">
              ลืมรหัสผ่าน?
            </button>
          </div>

          {error && <div className="text-[12px] text-danger mb-2 text-center">{error}</div>}

          <button
            onClick={submit}
            disabled={busy}
            className="w-full bg-primary text-white rounded-full py-3.5 text-[14px] font-bold mt-3 shadow-lg shadow-primary/30 disabled:opacity-60 disabled:shadow-none transition-shadow"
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
