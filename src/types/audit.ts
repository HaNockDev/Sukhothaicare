export interface AuditLogEntry {
	id?: number;
	householdUuid: string;
	memberId: string | null;
	fieldPath: string;
	oldValue: unknown;
	newValue: unknown;
	changedBy: string;
	changedAt: string;
	source: "survey_app_offline" | "review_portal" | "admin_correction";
}
