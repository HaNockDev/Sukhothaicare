import type { AccessType } from "@/lib/types";

import { useState } from "react";

import { WizardShell } from "@/components/WizardShell";
import { Section, TextInput, PillGroup, TextArea } from "@/components/FormPrimitives";
import { PinMap } from "@/components/PinMap";
import { ThaiAddressPicker } from "@/components/ThaiAddressPicker";
import { useDraftStore } from "@/lib/store";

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
      backTo="/"
      nextLabel="ถัดไป"
      nextTo="/survey/house-type"
      progress={{ current: 1, total: 5 }}
      subtitle="ขั้นตอน 1 จาก 5 · ครัวเรือน"
      title="ตำแหน่งครัวเรือน"
    >
      <Section required hint="แตะบนแผนที่เพื่อปักหมุด หรือกดใช้ตำแหน่งปัจจุบัน" title="ปักหมุดตำแหน่งบ้าน">
        <PinMap
          lat={draft.location.lat}
          lng={draft.location.lng}
          onPick={(lat, lng) => setDraft((h) => ({ ...h, location: { lat, lng } }))}
        />
        <button
          className="mt-2 text-[12px] font-semibold text-primary flex items-center gap-1 disabled:opacity-50"
          disabled={locating}
          type="button"
          onClick={useCurrentLocation}
        >
          <svg fill="none" height="14" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" width="14">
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
          placeholder="เช่น 99/1 หมู่ 3"
          value={draft.addressText}
          onChange={(v) => setDraft((h) => ({ ...h, addressText: v }))}
        />
      </Section>

      <ThaiAddressPicker
        districtCode={draft.districtCode}
        provinceCode={draft.provinceCode}
        subdistrictCode={draft.subdistrictCode}
        onChange={(next) => setDraft((h) => ({ ...h, ...next }))}
      />
      {draft.postalCode && (
        <div className="text-[11px] text-ink-400 -mt-2">รหัสไปรษณีย์: {draft.postalCode}</div>
      )}

      <Section required title="ลักษณะทางเข้าบ้าน">
        <PillGroup
          options={ACCESS_TYPES}
          value={draft.access.accessType}
          onChange={(v) => setDraft((h) => ({ ...h, access: { ...h.access, accessType: v } }))}
        />
      </Section>

      <Section hint="เช่น ถัดจากวัด, ตรงข้ามร้านชำ" title="จุดสังเกต / แลนด์มาร์ก">
        <TextInput
          placeholder="จุดสังเกตใกล้บ้าน"
          value={draft.access.landmark}
          onChange={(v) => setDraft((h) => ({ ...h, access: { ...h.access, landmark: v } }))}
        />
      </Section>

      <Section title="หมายเหตุเพิ่มเติมสำหรับทีมช่วยเหลือ">
        <TextArea
          placeholder="ข้อมูลอื่น ๆ ที่ทีมกู้ภัยควรรู้ก่อนเข้าถึงบ้านหลังนี้"
          value={draft.access.notes}
          onChange={(v) => setDraft((h) => ({ ...h, access: { ...h.access, notes: v } }))}
        />
      </Section>
    </WizardShell>
  );
}
