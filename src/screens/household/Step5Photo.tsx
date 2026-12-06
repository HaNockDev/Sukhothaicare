import { useRef } from "react";
import { WizardShell } from "../../components/WizardShell";
import { Section, TextArea } from "../../components/FormPrimitives";
import { useDraftStore } from "../../lib/store";

export default function Step5Photo() {
  const { draft, setDraft } = useDraftStore();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const assetId = URL.createObjectURL(file); // local-only preview; real upload happens at sync time
      setDraft((h) => ({ ...h, photos: [...h.photos, { assetId, caption: "", takenAt: new Date().toISOString() }] }));
    });
  };

  return (
    <WizardShell
      title="ถ่ายรูปประกอบ"
      subtitle="ขั้นตอน 5 จาก 5 &middot; ครัวเรือน"
      backTo="/survey/member/5/mood"
      nextTo="/survey/review"
      nextLabel="ถัดไป: ตรวจทาน"
      progress={{ current: 5, total: 5 }}
    >
      <Section title="รูปถ่ายหน้าบ้าน / สภาพแวดล้อม" hint="ไม่บังคับ แต่ช่วยให้ทีมช่วยเหลือระบุตำแหน่งได้ง่ายขึ้น">
        <div className="grid grid-cols-3 gap-2 mb-2">
          {draft.photos.map((p, i) => (
            <img key={i} src={p.assetId} className="w-full aspect-square object-cover rounded-lg border border-ink-100" />
          ))}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full aspect-square rounded-lg border-2 border-dashed border-ink-200 flex items-center justify-center text-ink-400"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </button>
        </div>
        <input ref={inputRef} type="file" accept="image/*" capture="environment" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
      </Section>

      <Section title="คำอธิบายเพิ่มเติม">
        <TextArea value={draft.photoNote} onChange={(v) => setDraft((h) => ({ ...h, photoNote: v }))} placeholder="สิ่งที่อยากให้ทีมช่วยเหลือรู้เกี่ยวกับสภาพบ้าน/พื้นที่รอบบ้าน" />
      </Section>
    </WizardShell>
  );
}
