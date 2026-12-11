import type { Caregiver, Household, RiskLevel, VulnerableMember } from "@/types/household";

/** Display helper — firstName/lastName are stored separately (item 6), join them (plus prefix, if set) for anywhere that still shows one name. */
export function memberFullName(
	m: Pick<VulnerableMember, "firstName" | "lastName"> & Partial<Pick<VulnerableMember, "prefix">>
): string {
	return `${m.prefix ? m.prefix + " " : ""}${m.firstName} ${m.lastName}`.trim();
}

export function surveyorFullName(s: Pick<Household["surveyor"], "firstName" | "lastName">): string {
	return `${s.firstName} ${s.lastName}`.trim();
}

export function caregiverFullName(c: Pick<Caregiver, "firstName" | "lastName">): string {
	return `${c.firstName} ${c.lastName}`.trim();
}

/**
 * A household list (Home.tsx's home screen, ApproveList.tsx's review queue)
 * is a list of *households*, not of the people in them — each row used to
 * lead with members[0]'s name as its bold heading, which read exactly like
 * a one-person-per-row directory instead. These two give a row its
 * household-level identity (where it is + its official code once synced)
 * so the member(s) only show up once you open it.
 */
export function householdTitle(h: Pick<Household, "displayCode" | "addressText">): string {
	const where = h.addressText.trim() || "(ยังไม่ระบุที่อยู่)";

	return h.displayCode ? `${h.displayCode} · ${where}` : where;
}

export function householdSubtitle(h: Pick<Household, "members">): string {
	const head = h.members[0] ? memberFullName(h.members[0]) : "";
	const count = `${h.members.length} คนในครัวเรือน`;

	return head ? `${head} · ${count}` : count;
}

/** Highest-severity risk across every member, not just members[0] — a
 * household list row (and its risk dot) should reflect whoever in that
 * household is most at risk, since the row no longer represents one person. */
export function householdRiskLevel(h: Pick<Household, "members">): RiskLevel | null {
	if (h.members.some((m) => m.riskLevel === "critical_red")) return "critical_red";
	if (h.members.some((m) => m.riskLevel === "high_yellow")) return "high_yellow";
	if (h.members.some((m) => m.riskLevel === "low_white")) return "low_white";

	return null;
}

/** Display text for a household's own caregiver roster (Household.caregivers
 * — a separate roster of people, not references into `members`; see that
 * field's comment). */
export function householdCaregiverNames(h: Pick<Household, "caregivers">): string {
	const names = h.caregivers.map((c) => caregiverFullName(c) || "(ไม่ระบุชื่อ)");

	return names.length ? names.join(", ") : "ยังไม่ได้เพิ่มผู้ดูแล";
}

/**
 * A household's overall review.status is now derived from each member's
 * own sectionStatus (sectionKey = memberId) rather than set directly —
 * HouseholdDetail.tsx approves/rejects members one at a time, so "has this
 * household been dealt with" has to be computed from all of them:
 *   - any member rejected          -> household "rejected"
 *   - every member approved        -> household "approved"
 *   - anything else (mixed/unset)  -> household "pending_review"
 * An empty household (no members yet) is left as "pending_review" too —
 * there's nothing to approve, so it shouldn't silently read as approved.
 */
/** The backend's review.sectionStatus map keys a member's own decision as
 * "member:<memberId>" (not the bare memberId) — it reuses the same map
 * that used to also hold "location"/"house" keys for the old per-section
 * design, and `member:` disambiguates a memberId from those. Both
 * householdDerivedReviewStatus and HouseholdDetail.tsx's patchSection calls
 * must use this exact key or they'll silently talk past the backend's own
 * copy of the same map. */
export function memberSectionKey(memberId: string): string {
	return `member:${memberId}`;
}

export function householdDerivedReviewStatus(
	members: Pick<VulnerableMember, "memberId">[],
	sectionStatus: Record<string, "approved" | "pending" | "rejected">
): "approved" | "rejected" | "pending_review" {
	if (members.length === 0) return "pending_review";
	const statuses = members.map((m) => sectionStatus[memberSectionKey(m.memberId)] ?? "pending");

	if (statuses.some((s) => s === "rejected")) return "rejected";
	if (statuses.every((s) => s === "approved")) return "approved";

	return "pending_review";
}

export function emptyMember(): VulnerableMember {
	return {
		memberId: crypto.randomUUID(),
		prefix: "",
		firstName: "",
		lastName: "",
		memberContact: "",
		hospitalName: "",
		insuranceType: "",
		riskLevel: null,
		riskCriteria: [],
		evacNeeds: { types: [], medicationNote: "", otherNote: "" },
		mood: { category: null, consentGiven: false, assessedAt: null },
		healthDataConsent: false,
	};
}

export function emptyCaregiver(): Caregiver {
	return {
		caregiverId: crypto.randomUUID(),
		firstName: "",
		lastName: "",
		phone: "",
	};
}

export function emptyHousehold(): Household {
	const now = new Date().toISOString();

	return {
		householdUuid: crypto.randomUUID(),
		displayCode: null,
		surveyor: {
			userId: "",
			firstName: "",
			lastName: "",
			role: null,
			roleOtherText: "",
			address: "",
			phone: "",
			lineId: "",
		},
		location: { lat: null, lng: null },
		addressText: "",
		provinceCode: null,
		districtCode: null,
		subdistrictCode: null,
		postalCode: "",
		access: { accessType: null, landmark: "", notes: "" },
		houseStructure: null,
		goBagStatus: null,
		photos: [],
		photoNote: "",
		members: [emptyMember()],
		caregivers: [],
		review: {
			status: "draft",
			reviewedBy: null,
			reviewedAt: null,
			rejectReason: null,
			sectionStatus: {},
		},
		syncMeta: {
			deviceId: "local-device",
			createdOfflineAt: now,
			syncedAt: null,
			lastModifiedAt: now,
		},
	};
}
