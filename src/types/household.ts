// Data model mirrors the MongoDB schema agreed on for the SukhothaiCare backend.
// Kept local-first in IndexedDB (via Dexie) so the app works fully offline;
// the same shape is what gets POSTed to the sync endpoint once online.

import type { SurveyorRole } from "@/types/surveyor";

export type RiskLevel = "critical_red" | "high_yellow" | "low_white";
export type ReviewStatus = "draft" | "submitted" | "pending_review" | "approved" | "rejected";
export type AccessType =
	"main_road" | "narrow_alley_no_vehicle" | "foot_access_only" | "boat_required" | "other";
export type HouseStructure = "single_story_ground" | "two_story" | "stilt_house";
export type GoBagStatus = "ready" | "incomplete" | "none_urgent";
export type MoodCategory =
	"high_stress" | "depression_risk" | "suicide_risk" | "burnout_unresponsive" | "normal";

export interface VulnerableMember {
	memberId: string; // uuid, local key within the household
	// คำนำหน้าชื่อ — free text with suggestions (AutocompleteInput), not a
	// closed enum like the surveyor's own prefix (utils/namePrefixes.ts):
	// a general population survey runs into prefixes that list doesn't
	// cover (เด็กชาย/เด็กหญิง, คุณ, พระ, cremated/ยศ, ...), so this stays
	// free text with common ones offered as suggestions.
	prefix: string;
	firstName: string;
	lastName: string;
	memberContact: string; // phone or LINE ID of the vulnerable person themself
	hospitalName: string;
	insuranceType: string;

	riskLevel: RiskLevel | null;
	riskCriteria: string[]; // e.g. ["bedridden", "disabled"]

	evacNeeds: {
		types: string[]; // ambulance / boat / oxygen / diet / clothes / medication / other
		medicationNote: string;
		otherNote: string;
	};

	mood: {
		category: MoodCategory | null;
		consentGiven: boolean;
		assessedAt: string | null;
	};

	healthDataConsent: boolean; // PDPA — required before risk/mood fields are stored
}

/** A household's own "ผู้ดูแล" (caregiver) — a *separate* roster from
 * `members`, with its own name/phone fields. A caregiver is often not
 * one of the people being surveyed as vulnerable in this household at
 * all (a neighbor, a relative who isn't themselves vulnerable), so this
 * is never a reference into `members` — see CaregiversStep.tsx. */
export interface Caregiver {
	caregiverId: string; // uuid, local key within the household
	firstName: string;
	lastName: string;
	phone: string;
}

export interface Household {
	householdUuid: string; // created client-side, never collides across offline devices
	displayCode: string | null; // server assigns a human-readable code after sync

	surveyor: {
		// Identity comes from the logged-in, admin-approved อสม. account — not
		// typed in on every survey. Until real login/registration ships, this is
		// filled from services/currentUser.ts (a stand-in "session"). `userId` is what
		// a real auth system would supply; keep it even though it's unused by
		// the test backend today, so wiring up real login later is a rename,
		// not a schema change.
		userId: string;
		firstName: string;
		lastName: string;
		role: SurveyorRole | null;
		roleOtherText: string;
		address: string;
		phone: string;
		lineId: string;
	};

	location: { lat: number | null; lng: number | null };
	// บ้านเลขที่ / หมู่ / ถนน / ซอย — stays free text, there's no standard
	// dataset for this part. Tambon/amphoe/changwat are picked from the
	// standard Thai administrative-division dataset (utils/thaiAddress.ts) as
	// three dependent dropdowns instead of free text, per item 5 — see
	// `provinceCode`/`districtCode`/`subdistrictCode` below.
	addressText: string;
	provinceCode: string | null;
	districtCode: string | null; // อำเภอ/เขต
	subdistrictCode: string | null; // ตำบล/แขวง
	postalCode: string;
	access: {
		accessType: AccessType | null;
		landmark: string;
		notes: string;
	};

	houseStructure: HouseStructure | null;
	goBagStatus: GoBagStatus | null;

	photos: { assetId: string; caption: string; takenAt: string }[];
	photoNote: string;

	members: VulnerableMember[];

	// "ผู้ดูแล" (caregiver) used to be a free-text name/phone pair typed
	// separately for each member. First reworked into a list of references
	// into `members` (by memberId), on the assumption a caregiver is always
	// one of the people being surveyed — but a caregiver is often someone
	// else entirely (a neighbor, a relative who isn't themselves
	// vulnerable), so caregivers are their own household-level roster
	// instead, managed on its own step (CaregiversStep.tsx).
	caregivers: Caregiver[];

	review: {
		status: ReviewStatus;
		reviewedBy: string | null;
		reviewedAt: string | null;
		rejectReason: string | null;
		// Per-section approval. HouseholdDetail.tsx uses this to approve/reject
		// each vulnerable member individually (key = memberSectionKey(memberId),
		// i.e. "member:<memberId>" — matches the backend's own convention,
		// which also used "location"/"house" keys under an earlier, now-
		// reverted per-section design) rather than only as a whole-household
		// decision — `status` above is then derived from these (see
		// householdDerivedReviewStatus below).
		sectionStatus: Record<string, "approved" | "pending" | "rejected">;
	};

	syncMeta: {
		deviceId: string;
		createdOfflineAt: string;
		syncedAt: string | null;
		lastModifiedAt: string;
	};
}
