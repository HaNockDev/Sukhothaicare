import { Camera } from "lucide-react";
import { useRef } from "react";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { TextArea } from "@/components/form/TextArea";
import { useDraftStore } from "@/stores/draft";
import { MAX_PHOTOS, addLocalPhoto } from "@/db/photos";
import { resizeImage } from "@/services/resizeImage";
import { usePhotoUrl } from "@/hooks/usePhotoUrl";
import { IconButton } from "@/components/ui/IconButton";

function PhotoTile({ assetId, householdUuid }: { assetId: string; householdUuid: string }) {
	const url = usePhotoUrl(assetId, householdUuid);

	if (assetId.startsWith("blob:")) {
		return (
			<div className="flex aspect-square w-full items-center justify-center rounded-lg bg-ink-100 text-[0.75rem] text-ink-400">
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
						<IconButton
							className="aspect-square w-full text-ink-2"
							icon={<Camera size={22} strokeWidth={2} />}
							label="เพิ่มรูปถ่าย"
							slotClassName="w-full"
							type="button"
							variant="secondary"
							onClick={() => inputRef.current?.click()}
						/>
					)}
				</div>
				{draft.photos.length >= MAX_PHOTOS && (
					<p className="mb-2 text-[0.8125rem] text-ink-500">ครบ 6 รูปแล้ว</p>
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
