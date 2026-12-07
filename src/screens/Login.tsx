import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhoneInput, TextInput } from "../components/FormPrimitives";
import loginLogo from "../assets/login-logo.png";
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
 * artwork the user supplied — not redrawn — per their explicit "use the
 * logo I gave you, don't change it" instruction; the only edit is
 * removing its baked-in white card background (login-logo.png is a
 * cutout of the original login-logo.jpg) so it sits directly on the
 * gradient instead of floating inside a white box, per their follow-up
 * ask for it bigger and without a frame. The hero
 * background is a few overlapping wave bands in the blue tones from
 * their second reference image, each drifting sideways on its own slow
 * CSS loop (`@keyframes lw-drift`, defined once in index.css) for a
 * subtle "moving water" feel — paused for anyone with
 * prefers-reduced-motion. The submit button stays `primary` blue, never
 * the brand gold, per the design system's own rule (tailwind.config.ts:
 * "brand ... never on buttons").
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
      {/* Hero: deep-blue gradient with slow, layered, animated wave bands */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1E6FBF] via-primary to-[#073D6E] pt-12 pb-28">
        {/* three wave bands, each a seamlessly-tiling SVG sliding sideways on its own loop */}
        <svg
          className="lw-wave absolute left-0 w-[200%] opacity-[0.18]"
          style={{ bottom: "-10px", height: "160px", animationDuration: "22s" }}
          viewBox="0 0 880 160"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 70 C 70 110 150 30 220 70 C 290 110 370 30 440 70 L440 160 L0 160 Z
               M440 70 C 510 110 590 30 660 70 C 730 110 810 30 880 70 L880 160 L440 160 Z"
            fill="#FFFFFF"
          />
        </svg>
        <svg
          className="lw-wave absolute left-0 w-[200%] opacity-[0.14]"
          style={{ bottom: "-6px", height: "120px", animationDuration: "16s", animationDirection: "reverse" }}
          viewBox="0 0 880 120"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 50 C 80 10 140 90 220 50 C 300 10 360 90 440 50 L440 120 L0 120 Z
               M440 50 C 520 10 580 90 660 50 C 740 10 800 90 880 50 L880 120 L440 120 Z"
            fill="#FFFFFF"
          />
        </svg>

        <div className="relative flex flex-col items-center px-6">
          <img
            src={loginLogo}
            alt="Sukhothaicare"
            className="w-44 h-44 tablet:w-52 tablet:h-52 object-contain drop-shadow-xl"
          />
          <div className="text-[14px] text-white/80 font-semibold tracking-wide mt-1">Sukhothaicare</div>
          <div className="text-[24px] tablet:text-[27px] font-bold text-white tracking-tight drop-shadow-sm mt-0.5 text-center leading-tight">
            ระบบสำรวจกลุ่มเปราะบาง
          </div>
        </div>

        {/* final wave cut into the white sheet below, per the reference layout — also drifting, slowest of the three */}
        <svg
          className="lw-wave absolute left-0 w-[200%]"
          style={{ bottom: "-1px", height: "80px", animationDuration: "30s" }}
          viewBox="0 0 880 80"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 36 C 110 72 260 4 440 34 L440 80 L0 80 Z
               M440 36 C 550 72 700 4 880 34 L880 80 L440 80 Z"
            fill="#FFFFFF"
          />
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
