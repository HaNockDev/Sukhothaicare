import { useState } from "react";
import { WizardShell } from "../../components/WizardShell";
import { Section, TextInput, PillGroup, TextArea } from "../../components/FormPrimitives";
import { PinMap } from "../../components/PinMap";
import { ThaiAddressPicker } from "../../components/ThaiAddressPicker";
import { useDraftStore } from "../../lib/store";
import type { AccessType } from "../../lib/types";

const ACCESS_TYPES: { value: AccessType; label: string }[] = [
  { value: "main_road", label: "ติดถนนใหญ่" },
  { value: "narrow_alley_no_vehicle", label: "ซอยแคบ รถเข้าไม่ได้" },
  { value: "foot_access_only", label: "เข้าถึงได้เฉพาะทางเดิน" },
  { value: "boat_required", label: "ต้องใช้เรือ" },
  { value: "other", label: "อื่น ๆ" },
];

/**
 * Item 13 fix: the original "ข้อมูลกำกับความช่วยเหลือด่วน" was one free-text box.
 * It's split into three fields so a rescue team can actually act on it without
 * reading prose first: a fixed access-type category (filterable/searchable),
 * a short landmark line, and a free-text notes field for anything else.
 */
export default function Step2Pin() {
  const { draft, setDraft } = useDraftStore();
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("อุปกรณ์นี้ไม่รองรับการระบุตำแหน่ง");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setDraft((h) => ({ ...h, location: { lat: pos.coords.latitude, lng: pos.coords.longitude } }));
      },
      (err) => {
        // Previously this had no error handler at all, so a denied
        // permission or a timeout failed completely silently — the button
        // looked like it did nothing, same symptom as the map not
        // re-centering (see RecenterOnChange in PinMap.tsx).
        setLocating(false);
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? "ไม่ได้รับอนุญาตให้เข้าถึงตำแหน่ง กรุณาอนุญาตการใช้ตำแหน่งในเบราว์เซอร์"
            : "ไม่สามารถระบุตำแหน่งได้ ลองใหม่อีกครั้งหรือปักหมุดเองบนแผนที่"
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <WizardShell
      title="ตำแหน่งครัวเรือน"
      subtitle="ขั้นตอน 2 จาก 5 &middot; ครัวเรือน"
      backTo="/survey/surveyor"
      nextTo="/survey/house-type"
      nextLabel="ถัดไป"
      progress={{ current: 2, total: 5 }}
    >
      <Section title="ปักหมุดตำแหน่งบ้าน" required hint="แตะบนแผนที่เพื่อปักหมุด หรือกดใช้ตำแหน่งปัจจุบัน">
        <PinMap
          lat={draft.location.lat}
          lng={draft.location.lng}
          onPick={(lat, lng) => setDraft((h) => ({ ...h, location: { lat, lng } }))}
        />
        <button
          type="button"
          onClick={useCurrentLocation}
          disabled={locating}
          className="mt-2 text-[12px] font-semibold text-primary flex items-center gap-1 disabled:opacity-50"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          {locating ? "กำลังค้นหาตำแหน่ง..." : "ใช้ตำแหน่งปัจจุบัน"}
        </button>
        {locationError && <div className="text-[11px] text-danger mt-1">{locationError}</div>}
        {draft.location.lat && (
          <div className="text-[11px] text-ink-400 mt-1">
            {draft.location.lat.toFixed(5)}, {draft.location.lng?.toFixed(5)}
          </div>
        )}
      </Section>

      <Section title="ที่อยู่ (บ้านเลขที่ / หมู่ / ถนน / ซอย)">
        <TextInput
          value={draft.addressText}
          onChange={(v) => setDraft((h) => ({ ...h, addressText: v }))}
          placeholder="เช่น 99/1 หมู่ 3"
        />
      </Section>

      <ThaiAddressPicker
        provinceCode={draft.provinceCode}
        districtCode={draft.districtCode}
        subdistrictCode={draft.subdistrictCode}
        onChange={(next) => setDraft((h) => ({ ...h, ...next }))}
      />
      {draft.postalCode && (
        <div className="text-[11px] text-ink-400 -mt-2">รหัสไปรษณีย์: {draft.postalCode}</div>
      )}

      <Section title="ลักษณะทางเข้าบ้าน" required>
        <PillGroup
          options={ACCESS_TYPES}
          value={draft.access.accessType}
          onChange={(v) => setDraft((h) => ({ ...h, access: { ...h.access, accessType: v } }))}
        />
      </Section>

      <Section title="จุดสังเกต / แลนด์มาร์ก" hint="เช่น ถัดจากวัด, ตรงข้ามร้านชำ">
        <TextInput
          value={draft.access.landmark}
          onChange={(v) => setDraft((h) => ({ ...h, access: { ...h.access, landmark: v } }))}
          placeholder="จุดสังเกตใกล้บ้าน"
        />
      </Section>

      <Section title="หมายเหตุเพิ่มเติมสำหรับทีมช่วยเหลือ">
        <TextArea
          value={draft.access.notes}
          onChange={(v) => setDraft((h) => ({ ...h, access: { ...h.access, notes: v } }))}
          placeholder="ข้อมูลอื่น ๆ ที่ทีมกู้ภัยควรรู้ก่อนเข้าถึงบ้านหลังนี้"
        />
      </Section>
    </WizardShell>
  );
}
