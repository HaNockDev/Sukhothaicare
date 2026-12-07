import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput, TextInput } from "../components/FormPrimitives";
import { CareIllustration } from "../components/CareIllustration";
import { login } from "../lib/auth";

/**
 * App entry point. This is the very first screen on a fresh device/browser
 * (see RequireApprovedSurveyor — it checks for a session before checking
 * registration), so it's deliberately a "welcome" style screen: a wave-cut
 * colored hero up top (illustration + app name) and the actual sign-in
 * form on a plain white sheet below, so the inputs stay easy to read —
 * phone + password, one primary action, registration as a secondary link.
 *
 * Hero palette is a warm teal-to-blue gradient, chosen (per conversation)
 * to read as approachable/caring rather than corporate-blue or a flashy
 * purple-fintech gradient — this and the illustration (CareIllustration)
 * are identity-only styling for this screen, not new design-system colors;
 * the brand gold still stays off every interactive control per the design
 * system's own rule (tailwind.config.ts: "brand ... never on buttons") —
 * the submit button is still plain `primary` blue.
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
      <div className="relative overflow-hidden bg-gradient-to-br from-[#1F8A76] via-[#1C7FA0] to-primary pt-10 pb-20">
        <div className="pointer-events-none absolute -top-10 -left-14 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute top-6 right-0 w-40 h-40 rounded-full bg-brand/20 blur-2xl" />

        <div className="relative flex flex-col items-center px-6">
          <div className="w-28 h-28 tablet:w-32 tablet:h-32 rounded-[28px] bg-white/95 shadow-xl flex items-center justify-center p-3">
            <CareIllustration className="w-full h-full" />
          </div>
          <div className="text-[26px] font-bold text-white tracking-tight drop-shadow-sm mt-3">Sukhothaicare</div>
          <div className="text-[13px] text-white/85 mt-0.5 font-medium">ระบบสำรวจกลุ่มเปราะบาง</div>
        </div>

        {/* layered wave divider into the white sheet below */}
        <svg
          className="absolute -bottom-px left-0 w-full h-[70px]"
          viewBox="0 0 440 70"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M0 30 C 90 60, 180 0, 440 28 L440 70 L0 70 Z" fill="#EAF7F3" opacity="0.6" />
          <path d="M0 42 C 110 10, 260 55, 440 18 L440 70 L0 70 Z" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Form sheet */}
      <div className="relative px-6 pb-10 -mt-2">
        <div className="w-full max-w-xs tablet:max-w-sm mx-auto">
          <div className="text-[19px] font-bold text-ink-900 mb-1">ยินดีต้อนรับกลับ</div>
          <div className="text-[13px] text-ink-400 mb-6">เข้าสู่ระบบเพื่อดูแลกลุ่มเปราะบางในพื้นที่ของคุณ</div>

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
