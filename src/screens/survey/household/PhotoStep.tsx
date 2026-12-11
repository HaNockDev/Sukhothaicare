import { useRef } from "react";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { TextArea } from "@/components/form/TextArea";
import { useDraftStore } from "@/stores/draft";
import { MAX_PHOTOS, addLocalPhoto } from "@/db/photos";
import { resizeImage } from "@/services/resizeImage";
import { usePhotoUrl } from "@/hooks/usePhotoUrl";

function PhotoTile({ assetId, householdUuid }: { assetId: string; householdUuid: string }) {
	const url = usePhotoUrl(assetId, householdUuid);

	if (assetId.startsWith("blob:")) {
		return (
			<div className="flex aspect-square w-full items-center justify-center rounded-lg bg-ink-100 text-[12px] text-ink-400">
				ไม่มีรูป
			</div>
		);
	}
	if (!url) return <div className="aspect-square w-full rounded-lg bg-ink-100" />;

	return (
		<img
			alt=""
			className="aspect-square w-full rounded-lg border border-ink-100 object-cover"
			src={url}
		/>
	);
}

export default function PhotoStep() {
	const { draft, setDraft } = useDraftStore();
	const inputRef = useRef<HTMLInputElement>(null);

	const handleFiles = async (files: FileList | null) => {
		if (!files) return;
		let room = MAX_PHOTOS - draft.photos.length;

		for (const file of Array.from(files)) {
			if (room-- <= 0) break;
			try {
				const assetId = await addLocalPhoto(draft.householdUuid, await resizeImage(file));

				setDraft((h) => ({
					...h,
					photos: [
						...h.photos,
						{ assetId, caption: "", takenAt: new Date().toISOString() },
					],
				}));
			} catch (e) {
				// A file the browser cannot decode, or storage full: say so instead
				// of silently dropping the photo.
				// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
				console.error("adding photo failed", e);
				window.alert("เพิ่มรูปไม่สำเร็จ กรุณาลองใหม่");

				return;
			}
		}
	};

	return (
		<WizardShell
			backTo="/survey/caregivers"
			nextLabel="ถัดไป: ตรวจทาน"
			nextTo="/survey/review"
			progress={{ current: 5, total: 5 }}
			subtitle="ขั้นตอน 5 จาก 5 · ครัวเรือน"
			title="ถ่ายรูปประกอบ"
		>
			<Section
				hint="ไม่บังคับ แต่ช่วยให้ทีมช่วยเหลือระบุตำแหน่งได้ง่ายขึ้น"
				title="รูปถ่ายหน้าบ้าน / สภาพแวดล้อม"
			>
				<div className="mb-2 grid grid-cols-3 gap-2">
					{draft.photos.map((p, i) => (
						<PhotoTile
							key={i}
							assetId={p.assetId}
							householdUuid={draft.householdUuid}
						/>
					))}
					{draft.photos.length < MAX_PHOTOS && (
						<button
							className="flex aspect-square w-full items-center justify-center rounded-lg border-2 border-dashed border-ink-200 text-ink-400"
							type="button"
							onClick={() => inputRef.current?.click()}
						>
							<svg
								fill="none"
								height="22"
								stroke="currentColor"
								strokeWidth="2"
								viewBox="0 0 24 24"
								width="22"
							>
								<path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
								<circle cx="12" cy="13" r="4" />
							</svg>
						</button>
					)}
				</div>
				{draft.photos.length >= MAX_PHOTOS && (
					<p className="mb-2 text-[13px] text-ink-500">ครบ 6 รูปแล้ว</p>
				)}
				<input
					ref={inputRef}
					hidden
					multiple
					accept="image/*"
					capture="environment"
					type="file"
					onChange={(e) => handleFiles(e.target.files)}
				/>
			</Section>

			<Section title="คำอธิบายเพิ่มเติม">
				<TextArea
					placeholder="สิ่งที่อยากให้ทีมช่วยเหลือรู้เกี่ยวกับสภาพบ้าน/พื้นที่รอบบ้าน"
					value={draft.photoNote}
					onChange={(v) => setDraft((h) => ({ ...h, photoNote: v }))}
				/>
			</Section>
		</WizardShell>
	);
}
