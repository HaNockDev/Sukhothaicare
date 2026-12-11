import type { HouseStructure } from "@/types/household";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { RadioCardGroup } from "@/components/form/RadioCardGroup";
import { useDraftStore } from "@/stores/draft";

const TYPES: { value: HouseStructure; label: string }[] = [
	{ value: "single_story_ground", label: "บ้านชั้นเดียว พื้นติดดิน" },
	{ value: "two_story", label: "บ้าน 2 ชั้น" },
	{ value: "stilt_house", label: "บ้านใต้ถุนสูง / เรือนยกพื้น" },
];

export default function HouseTypeStep() {
	const { draft, setDraft } = useDraftStore();

	return (
		<WizardShell
			backTo="/survey/pin"
			nextLabel="ถัดไป"
			nextTo="/survey/go-bag"
			progress={{ current: 2, total: 5 }}
			subtitle="ขั้นตอน 2 จาก 5 · ครัวเรือน"
			title="ลักษณะบ้าน"
		>
			<Section required hint="มีผลต่อความเสี่ยงเมื่อเกิดน้ำท่วม" title="ลักษณะโครงสร้างบ้าน">
				<RadioCardGroup
					options={TYPES}
					value={draft.houseStructure}
					onChange={(v) => setDraft((h) => ({ ...h, houseStructure: v }))}
				/>
			</Section>
		</WizardShell>
	);
}
