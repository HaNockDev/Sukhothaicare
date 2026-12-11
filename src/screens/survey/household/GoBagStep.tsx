import type { GoBagStatus } from "@/types/household";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { RadioCardGroup } from "@/components/form/RadioCardGroup";
import { useDraftStore } from "@/stores/draft";

const STATUSES: { value: GoBagStatus; label: string }[] = [
	{ value: "ready", label: "มีถุงยังชีพพร้อมอพยพแล้ว" },
	{ value: "incomplete", label: "มีแต่ไม่ครบ / ต้องเตรียมเพิ่ม" },
	{ value: "none_urgent", label: "ยังไม่มี (ต้องเร่งจัดเตรียม)" },
];

export default function GoBagStep() {
	const { draft, setDraft } = useDraftStore();

	return (
		<WizardShell
			backTo="/survey/house-type"
			nextLabel="ถัดไป: ข้อมูลสมาชิก"
			nextTo="/survey/member/1/info"
			progress={{ current: 3, total: 5 }}
			subtitle="ขั้นตอน 3 จาก 5 · ครัวเรือน"
			title="ถุงยังชีพฉุกเฉิน"
		>
			<Section required title="สถานะถุงยังชีพ (Go-Bag)">
				<RadioCardGroup
					options={STATUSES}
					value={draft.goBagStatus}
					onChange={(v) => setDraft((h) => ({ ...h, goBagStatus: v }))}
				/>
			</Section>
		</WizardShell>
	);
}
