import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Section, TextInput, PhoneInput, RadioCardGroup, PillGroup } from "../components/FormPrimitives";
import { ThaiAddressPicker } from "../components/ThaiAddressPicker";
import { SURVEYOR_ROLES } from "../lib/roles";
import { NAME_PREFIXES, type NamePrefix } from "../lib/namePrefixes";
import { findSubdistrict } from "../lib/thaiAddress";
import { getProfile, clearProfile, type SurveyorProfile } from "../lib/authProfile";
import { register, logout } from "../lib/auth";
import type { SurveyorRole } from "../lib/types";

/**
 * Register / account-status screen. One route (/register), three views
 * depending on the cached profile (lib/authProfile.ts, last synced from
 * the real backend by lib/auth.ts):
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
    await logout();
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
    p.prefix === "other" ? p.prefixOtherText || "อื่น ๆ" : NAME_PREFIXES.find((n) => n.value === p.prefix)?.label ?? "";

  const addressLabel = (p: SurveyorProfile) => {
    const sub = findSubdistrict(p.provinceCode, p.districtCode, p.subdistrictCode);
    const parts = [p.addressText, sub ? `ต.${sub.name}` : null].filter(Boolean);
    return parts.length ? parts.join(" ") : "—";
  };

  // ---- View: approved — "my account" ----
  if (profile?.status === "approved") {
    const roleLabel = SURVEYOR_ROLES.find((r) => r.value === profile.role)?.label ?? profile.role;
    return (
      <div className="h-full flex flex-col bg-ink-50">
        <div className="flex-shrink-0 bg-white border-b border-ink-100 px-4 pt-4 pb-3 tablet:px-8">
          <div className="text-[28px] font-bold text-ink-900 tracking-tight">บัญชีของฉัน</div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:max-w-xl tablet:mx-auto tablet:w-full">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-14 h-14 rounded-full bg-brand flex-shrink-0 flex items-center justify-center text-white text-xl font-bold">
              {profile.firstName.charAt(0)}
            </div>
            <div className="min-w-0">
              <div className="text-[17px] font-bold text-ink-900 truncate">
                {prefixLabel(profile)}{profile.firstName} {profile.lastName}
              </div>
              <div className="text-[13px] text-ink-400 truncate">{roleLabel}</div>
            </div>
          </div>

          {/* iOS "insetGrouped" list: uppercase section label above a white rounded card of divided rows */}
          <div className="text-[11px] font-semibold text-ink-400 uppercase tracking-wide px-1 mb-1.5">ข้อมูลติดต่อ</div>
          <div className="bg-white rounded-xl shadow-card overflow-hidden mb-5">
            <Row label="เบอร์โทรศัพท์" value={profile.phone || "—"} />
            <Row label="อีเมล" value={profile.email || "—"} />
            <Row label="LINE ID" value={profile.lineId || "—"} />
            <Row label="ที่อยู่" value={addressLabel(profile)} last />
          </div>

          <button
            onClick={() => navigate("/")}
            className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold mb-2.5"
          >
            เข้าสู่แอป
          </button>
          <button
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            className="w-full bg-white border border-ink-200 text-ink-700 rounded-xl py-3 text-[13.5px] font-bold mb-2.5"
          >
            ออกจากระบบ
          </button>
          <button onClick={startOver} className="w-full text-danger text-[12.5px] font-semibold py-1">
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
      <div className="h-full flex flex-col bg-ink-50">
        <BackToLoginHeader />
        <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mb-5 ${
              pending ? "bg-pending-bg" : "bg-danger-bg"
            }`}
          >
            {pending ? (
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#92400E" strokeWidth="2">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 3" />
              </svg>
            ) : (
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            )}
          </div>
          <div className="text-[19px] font-bold text-ink-900 mb-1.5">
            {pending ? "รอการอนุมัติจากแอดมิน" : "คำขอลงทะเบียนถูกปฏิเสธ"}
          </div>
          <div className="text-[13px] text-ink-500 mb-6 max-w-xs">
            {pending
              ? `ส่งคำขอลงทะเบียนในนาม ${prefixLabel(profile)}${profile.firstName} ${profile.lastName} แล้ว เมื่อแอดมินอนุมัติ บัญชีจะใช้งานได้ทันที`
              : profile.rejectReason ?? "กรุณาตรวจสอบข้อมูลและลงทะเบียนใหม่"}
          </div>

          {!pending && (
            <button onClick={startOver} className="bg-primary text-white rounded-xl px-5 py-3 text-[13.5px] font-bold mb-8">
              ลงทะเบียนใหม่
            </button>
          )}

          {pending && (
            <button
              onClick={() => navigate("/login")}
              className="bg-primary text-white rounded-xl px-5 py-3 text-[13.5px] font-bold mb-2"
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
    <div className="h-full flex flex-col bg-ink-50">
      <BackToLoginHeader />
      <div className="flex-shrink-0 bg-white border-b border-ink-100 px-4 pt-3 pb-3 tablet:px-8">
        <div className="text-[28px] font-bold text-ink-900 tracking-tight">ลงทะเบียน อสม.</div>
        <div className="text-[13px] text-ink-400 mt-0.5">กรอกข้อมูลเพื่อขอสิทธิ์สำรวจครัวเรือนกลุ่มเปราะบาง</div>
      </div>
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 tablet:px-8 tablet:py-6">
        <div className="flex flex-col gap-4 tablet:max-w-xl tablet:mx-auto">
          <Section title="คำนำหน้าชื่อ" required>
            <PillGroup options={NAME_PREFIXES} value={prefix} onChange={setPrefix} />
            {prefix === "other" && (
              <div className="mt-2">
                <TextInput value={prefixOtherText} onChange={setPrefixOtherText} placeholder="ระบุคำนำหน้าชื่อ" />
              </div>
            )}
          </Section>

          <div className="grid grid-cols-2 gap-3">
            <Section title="ชื่อ" required>
              <TextInput value={firstName} onChange={setFirstName} placeholder="ชื่อ" />
            </Section>
            <Section title="นามสกุล" required>
              <TextInput value={lastName} onChange={setLastName} placeholder="นามสกุล" />
            </Section>
          </div>

          <Section title="เบอร์โทรศัพท์" required>
            <PhoneInput value={phone} onChange={setPhone} />
          </Section>

          <Section title="อีเมล" required hint="ใช้สำหรับส่งรหัสกู้คืนบัญชี กรณีลืมรหัสผ่าน">
            <TextInput value={email} onChange={setEmail} placeholder="name@example.com" />
          </Section>

          <Section title="รหัสผ่าน" required hint="อย่างน้อย 8 ตัวอักษร">
            <TextInput value={password} onChange={setPassword} placeholder="รหัสผ่าน" type="password" />
          </Section>

          <Section title="ยืนยันรหัสผ่าน" required>
            <TextInput value={passwordConfirm} onChange={setPasswordConfirm} placeholder="กรอกรหัสผ่านอีกครั้ง" type="password" />
          </Section>

          <Section title="LINE ID">
            <TextInput value={lineId} onChange={setLineId} placeholder="ถ้ามี" />
          </Section>

          <Section title="ที่อยู่ (บ้านเลขที่ / หมู่ / ถนน / ซอย)">
            <TextInput value={addressText} onChange={setAddressText} placeholder="เช่น 99/1 หมู่ 3" />
          </Section>

          <ThaiAddressPicker
            provinceCode={provinceCode}
            districtCode={districtCode}
            subdistrictCode={subdistrictCode}
            onChange={(next) => {
              setProvinceCode(next.provinceCode);
              setDistrictCode(next.districtCode);
              setSubdistrictCode(next.subdistrictCode);
              setPostalCode(next.postalCode);
            }}
          />
          {postalCode && <div className="text-[11px] text-ink-400 -mt-2">รหัสไปรษณีย์: {postalCode}</div>}

          <Section title="ประเภทผู้สำรวจ" required>
            <RadioCardGroup options={SURVEYOR_ROLES} value={role} onChange={setRole} />
            {role === "other" && (
              <div className="mt-2">
                <TextInput value={roleOtherText} onChange={setRoleOtherText} placeholder="ระบุประเภทผู้สำรวจ" />
              </div>
            )}
          </Section>

          {error && <div className="text-[12px] text-danger">{error}</div>}
        </div>
      </div>
      <div className="flex-shrink-0 bg-white border-t border-ink-100 px-4 py-3 pb-5 tablet:px-8">
        <div className="tablet:max-w-xl tablet:mx-auto">
          <button
            onClick={submit}
            disabled={busy}
            className="w-full bg-primary text-white rounded-xl py-3.5 text-[14px] font-bold disabled:opacity-60"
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
        onClick={() => navigate("/login")}
        className="flex items-center gap-1 text-ink-500 text-[13px] font-semibold py-1"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        ยกเลิก
      </button>
    </div>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex justify-between items-center gap-3 px-3.5 py-3 ${last ? "" : "border-b border-ink-100"}`}>
      <span className="text-[13.5px] text-ink-900">{label}</span>
      <span className="text-[13px] text-ink-400 text-right truncate">{value}</span>
    </div>
  );
}
