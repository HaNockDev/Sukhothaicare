import type { Caregiver } from "@/types/household";

import { WizardShell } from "@/components/layout/WizardShell";
import { Section } from "@/components/form/Section";
import { TextInput } from "@/components/form/TextInput";
import { PhoneInput } from "@/components/form/PhoneInput";
import { askConfirm } from "@/stores/confirm";
import { useDraftStore } from "@/stores/draft";
import { emptyCaregiver } from "@/utils/household";
import { Button } from "@/components/ui/Button";

/**
 * "ผู้ดูแล" (caregiver) used to be a free-text name/phone pair typed
 * separately for every member (MemberInfoStep.tsx), then briefly reworked
 * into picking from the household's own vulnerable members — but a
 * caregiver is often someone else entirely (a neighbor, a relative who
 * isn't themselves vulnerable), so this is a real add/edit/delete roster
 * of its own: each entry has its own name/phone, independent of the
 * members list. Sits after the member steps and before the photo step.
 */
export default function CaregiversStep() {
	const { draft, setDraft } = useDraftStore();

	const addCaregiver = () => {
		setDraft((h) => ({ ...h, caregivers: [...h.caregivers, emptyCaregiver()] }));
	};

	const updateCaregiver = (caregiverId: string, patch: Partial<Caregiver>) => {
		setDraft((h) => ({
			...h,
			caregivers: h.caregivers.map((c) =>
				c.caregiverId === caregiverId ? { ...c, ...patch } : c
			),
		}));
	};

	const removeCaregiver = async (caregiverId: string, n: number) => {
		const confirmed = await askConfirm({
			title: `ลบผู้ดูแลคนที่ ${n}`,
			message: "ชื่อและเบอร์โทรที่กรอกไว้จะถูกลบ",
			confirmLabel: "ลบ",
			tone: "danger",
		});

		if (!confirmed) return;
		setDraft((h) => ({
			...h,
			caregivers: h.caregivers.filter((c) => c.caregiverId !== caregiverId),
		}));
	};

	return (
		<WizardShell
			backTo="/survey/member/5/mood"
			nextLabel="ถัดไป"
			nextTo="/survey/photo"
			progress={{ current: 4, total: 5 }}
			subtitle="ขั้นตอน 4 จาก 5 · ครัวเรือน"
			title="ผู้ดูแลครัวเรือน"
		>
			<Section
				hint="ผู้ดูแลอาจเป็นใครก็ได้ ไม่จำเป็นต้องเป็นสมาชิกกลุ่มเปราะบางที่สำรวจไว้ข้างต้น (เช่น เพื่อนบ้าน หรือญาติที่ไม่ได้ป่วย) — เพิ่มได้มากกว่า 1 คน หรือไม่เพิ่มเลยก็ได้ถ้าไม่มี"
				title="ผู้ดูแลในครัวเรือนนี้"
			>
				<div className="flex flex-col gap-3">
					{draft.caregivers.map((c, i) => (
						<div key={c.caregiverId} className="rounded-xl bg-white p-3.5 shadow-card">
							<div className="mb-2.5 flex items-center justify-between">
								<div className="text-[0.75rem] font-bold text-ink-900">
									ผู้ดูแลคนที่ {i + 1}
								</div>
								<Button
									className="text-danger-ink!"
									size="sm"
									variant="secondary"
									onClick={() => removeCaregiver(c.caregiverId, i + 1)}
								>
									ลบ
								</Button>
							</div>
							<div className="grid grid-cols-2 gap-3">
								<div>
									<div className="mb-1 text-[0.71875rem] text-ink-500">ชื่อ</div>
									<TextInput
										value={c.firstName}
										onChange={(v) =>
											updateCaregiver(c.caregiverId, { firstName: v })
										}
									/>
								</div>
								<div>
									<div className="mb-1 text-[0.71875rem] text-ink-500">
										นามสกุล
									</div>
									<TextInput
										value={c.lastName}
										onChange={(v) =>
											updateCaregiver(c.caregiverId, { lastName: v })
										}
									/>
								</div>
							</div>
							<div className="mt-3">
								<div className="mb-1 text-[0.71875rem] text-ink-500">เบอร์โทร</div>
								<PhoneInput
									value={c.phone}
									onChange={(v) => updateCaregiver(c.caregiverId, { phone: v })}
								/>
							</div>
						</div>
					))}

					{draft.caregivers.length === 0 && (
						<div className="py-1 text-[0.78125rem] text-ink-400">
							ยังไม่มีผู้ดูแลในรายการนี้
						</div>
					)}

					<Button slotClassName="w-full" variant="secondary" onClick={addCaregiver}>
						+ เพิ่มผู้ดูแล
					</Button>
				</div>
			</Section>
		</WizardShell>
	);
}
