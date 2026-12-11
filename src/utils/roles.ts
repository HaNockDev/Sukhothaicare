import type { SurveyorRole } from "@/types/household";

// Shared between Register.tsx's registration form and its own-account edit
// view (chosen once per account, not per survey) — pulled out so the two
// don't drift out of sync.
export const SURVEYOR_ROLES: { value: SurveyorRole; label: string }[] = [
	{ value: "asm_apr", label: "อสม. / อปพร." },
	{ value: "registered_adm", label: "อสม. ที่ขึ้นทะเบียนแล้ว" },
	{ value: "local_leader", label: "ผู้นำชุมชน" },
	{ value: "student_cofacilitator", label: "นักศึกษา/ผู้ช่วยลงพื้นที่" },
	{ value: "other", label: "อื่น ๆ" },
];
