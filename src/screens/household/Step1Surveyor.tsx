import { useEffect } from "react";
import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput } from "../../components/FormPrimitives";
import { RadioCardGroup } from "../../components/FormPrimitives";
import { PhoneInput } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";
import { SURVEYOR_ROLES as ROLES } from "../../lib/roles";
import { getCurrentSurveyor } from "../../lib/currentUser";

export default function Step1Surveyor() {
  const { draft, setDraft } = useDraftStore();
  const s = draft.surveyor;

  // Item 1: the surveyor's name shouldn't be typed in on every household — it
  // comes from the logged-in, admin-approved อสม. account (registered and
  // approved via /register, see lib/authProfile.ts). Only backfills when
  // empty, so it never clobbers a draft someone already started. App.tsx
  // only lets an approved surveyor reach this screen at all, so
  // getCurrentSurveyor() should never actually be null here — but it's
  // typed as possibly-null and this guards it anyway rather than asserting.
  useEffect(() => {
    if (!s.userId) {
      const current = getCurrentSurveyor();
      if (!current) return;
      setDraft((h) => ({
        ...h,
        surveyor: {
          ...h.surveyor,
          userId: current.userId,
          firstName: current.firstName,
          lastName: current.lastName,
          role: h.surveyor.role ?? current.defaultRole,
          phone: h.surveyor.phone || current.phone,
          lineId: h.surveyor.lineId || current.lineId,
          address: h.surveyor.address || current.address,
        },
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <WizardShell
      title="ข้อมูลผู้สำรวจ"
      // No longer a forced first step of the household wizard (the survey
      // now starts straight at the location step, with these fields
      // auto-filled from the logged-in account — see Main.tsx's
      // startNewSurvey) — this screen is only reached from Review.tsx's
      // "แก้ไข" button on the ผู้สำรวจ card, so it no longer claims a
      // numbered place ("1 จาก 5") in a sequence it's not part of.
      subtitle="แก้ไขข้อมูลผู้สำรวจ · ครัวเรือน"
      backTo="/survey/review"
      nextTo="/survey/review"
      nextLabel="บันทึก"
      offlineNotice
    >
      <Section title="ผู้สำรวจ" hint="ดึงจากบัญชี อสม. ที่เข้าสู่ระบบ (ผ่านการอนุมัติจากแอดมินแล้ว) ไม่ต้องกรอกเอง">
        <div className="flex items-center gap-2.5 bg-white border border-ink-100 rounded-xl px-3 py-2.5">
          <div className="w-8 h-8 rounded-full bg-brand flex-shrink-0 flex items-center justify-center text-white text-[13px] font-bold">
            {s.firstName ? s.firstName.charAt(0) : "?"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] font-semibold text-ink-900 truncate">
              {s.firstName || s.lastName ? `${s.firstName} ${s.lastName}` : "กำลังโหลดข้อมูลผู้ใช้..."}
            </div>
            <div className="text-[11px] text-ink-400">เข้าสู่ระบบแล้ว</div>
          </div>
        </div>
      </Section>

      <Section title="ประเภทผู้สำรวจ" required>
        <RadioCardGroup
          options={ROLES}
          value={s.role}
          onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, role: v } }))}
        />
        {s.role === "other" && (
          <div className="mt-2">
            <TextInput
              value={s.roleOtherText}
              onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, roleOtherText: v } }))}
              placeholder="ระบุประเภทผู้สำรวจ"
            />
          </div>
        )}
      </Section>

      <Section title="ที่อยู่ผู้สำรวจ">
        <TextInput value={s.address} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, address: v } }))} placeholder="บ้านเลขที่ / หมู่ / ตำบล" />
      </Section>

      <div className="grid grid-cols-2 gap-3">
        <Section title="เบอร์โทรศัพท์" required>
          <PhoneInput value={s.phone} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, phone: v } }))} />
        </Section>
        <Section title="LINE ID">
          <TextInput value={s.lineId} onChange={(v) => setDraft((h) => ({ ...h, surveyor: { ...h.surveyor, lineId: v } }))} placeholder="ถ้ามี" />
        </Section>
      </div>
    </WizardShell>
  );
}
