import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { PhoneInput } from "@/components/form/PhoneInput";
import { PasswordInput } from "@/components/form/PasswordInput";
import loginLogo from "@/assets/login-logo-framed.jpg";
import { login } from "@/services/auth";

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
 * divider, rounded-full inputs and button). The logo is the exact
 * artwork the user supplied (login-logo-framed.jpg — a centered square
 * crop of their latest upload, otherwise unedited), shown large inside a
 * white rounded-corner ("fillet") frame per their latest ask — after an
 * earlier round where they asked for it borderless, they came back
 * wanting a frame again, just with soft corners instead of the sharp
 * square one baked into an even earlier version of the artwork. The hero
 * background is a few overlapping wave bands in the blue tones from
 * their second reference image, each drifting sideways on its own slow
 * CSS loop (`@keyframes lw-drift`, defined once in index.css) for a
 * subtle "moving water" feel — paused for anyone with
 * prefers-reduced-motion. The submit button stays `primary` blue, never
 * the brand gold, per the design system's own rule (src/styles/index.css @theme:
 * "brand ... never on buttons").
 *
 * Calls the real backend (services/auth.ts -> POST /auth/login):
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
			{/* Hero: deep-blue gradient with slow, layered, animated S-curve wave bands */}
			<div className="relative overflow-hidden bg-linear-to-b from-[#1E6FBF] via-primary to-[#073D6E] pt-10 pb-36">
				{/* three wave bands, each a seamlessly-tiling SVG sliding sideways on its own loop.
            One cubic bezier spans the *whole* 440-unit tile (one tile ≈ one screen width),
            so each band reads as a single bold S-sweep across the screen rather than a
            busy repeated ripple — the previous version had two humps packed into one tile,
            which read as wavy noise instead of a clean S. */}
				<svg
					className="lw-wave absolute left-0 w-[200%] opacity-[0.18]"
					preserveAspectRatio="none"
					style={{ bottom: "-16px", height: "220px", animationDuration: "22s" }}
					viewBox="0 0 880 220"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M0 110 C 120 220 320 0 440 110 L440 220 L0 220 Z
               M440 110 C 560 220 760 0 880 110 L880 220 L440 220 Z"
						fill="#FFFFFF"
					/>
				</svg>
				<svg
					className="lw-wave absolute left-0 w-[200%] opacity-[0.14]"
					preserveAspectRatio="none"
					style={{
						bottom: "-10px",
						height: "170px",
						animationDuration: "16s",
						animationDirection: "reverse",
					}}
					viewBox="0 0 880 170"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M0 80 C 140 -20 300 180 440 80 L440 170 L0 170 Z
               M440 80 C 580 -20 740 180 880 80 L880 170 L440 170 Z"
						fill="#FFFFFF"
					/>
				</svg>

				<div className="relative flex flex-col items-center px-6">
					<div className="h-[clamp(180px,48vw,320px)] w-[clamp(180px,48vw,320px)] overflow-hidden rounded-[32px] bg-white shadow-xl">
						<img
							alt="Sukhothaicare"
							className="h-full w-full object-cover"
							src={loginLogo}
						/>
					</div>
					<div className="mt-3 text-[0.875rem] font-semibold tracking-wide text-white/80">
						Sukhothaicare
					</div>
					<div className="mt-0.5 text-center text-[1.375rem] leading-tight font-bold tracking-tight text-white drop-shadow-xs">
						ระบบสำรวจกลุ่มเปราะบาง
					</div>
				</div>

				{/* final wave cut into the white sheet below, per the reference layout — one bold,
            deep S-sweep across the full width (not a shallow ripple), still drifting
            slowly, slowest of the three */}
				<svg
					className="lw-wave absolute left-0 w-[200%]"
					preserveAspectRatio="none"
					style={{ bottom: "-1px", height: "130px", animationDuration: "30s" }}
					viewBox="0 0 880 130"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M0 55 C 160 150 280 -40 440 55 L440 130 L0 130 Z
               M440 55 C 600 150 720 -40 880 55 L880 130 L440 130 Z"
						fill="#FFFFFF"
					/>
				</svg>
			</div>

			{/* Form sheet */}
			<div className="relative -mt-3 px-6 pb-10">
				<div className="mx-auto w-full max-w-xs tablet:max-w-sm">
					<div className="mb-6 text-center text-[1.375rem] font-bold text-ink-900">
						<span className="font-normal">ยินดีต้อนรับ</span> กลับ!
					</div>

					<div className="mb-1 flex flex-col gap-3">
						<PhoneInput
							className="box-border w-full rounded-full border border-transparent bg-ink-50 px-5 py-3.5 text-base text-ink-900 outline-hidden focus:border-primary"
							placeholder="เบอร์โทรศัพท์"
							value={phone}
							onChange={setPhone}
						/>
						<PasswordInput
							className="box-border w-full rounded-full border border-transparent bg-ink-50 px-5 py-3.5 text-base text-ink-900 outline-hidden focus:border-primary"
							placeholder="รหัสผ่าน"
							value={password}
							onChange={setPassword}
						/>
					</div>

					<div className="mt-2 mb-1 flex justify-end">
						<button
							className="text-[0.78125rem] font-semibold text-primary"
							onClick={() => navigate("/forgot-password")}
						>
							ลืมรหัสผ่าน?
						</button>
					</div>

					{error && (
						<div className="mb-2 text-center text-[0.75rem] text-danger">{error}</div>
					)}

					<button
						className="mt-3 w-full rounded-full bg-primary py-3.5 text-[0.875rem] font-bold text-white shadow-lg shadow-primary/30 transition-shadow disabled:opacity-60 disabled:shadow-none"
						disabled={busy}
						onClick={submit}
					>
						{busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
					</button>

					<div className="mt-5 flex items-center justify-center gap-1.5 text-[0.8125rem]">
						<span className="text-ink-400">ยังไม่มีบัญชี?</span>
						<button
							className="font-bold text-primary"
							onClick={() => navigate("/register")}
						>
							ลงทะเบียน
						</button>
					</div>

					{/* Item 1: credits the research project this app was built for,
              on the one screen every user — even one who never registers —
              definitely sees. */}
					<div className="mt-8 px-2 text-center text-[0.65625rem] leading-relaxed text-ink-400">
						โครงการวิจัยการพัฒนาระบบและกลไกความร่วมมือเพื่อบริหารจัดการภัยพิบัติในพื้นที่เสี่ยงภัย
						<br />
						กรณีศึกษา จังหวัดสุโขทัย
						<br />
						มหาวิทยาลัยราชภัฏพิบูลสงคราม
					</div>
				</div>
			</div>
		</div>
	);
}
