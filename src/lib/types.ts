// Data model mirrors the MongoDB schema agreed on for the SukhothaiCare backend.
// Kept local-first in IndexedDB (via Dexie) so the app works fully offline;
// the same shape is what gets POSTed to the sync endpoint once online.

export type RiskLevel = "critical_red" | "high_yellow" | "low_white";
export type ReviewStatus = "draft" | "submitted" | "pending_review" | "approved" | "rejected";
export type AccessType =
  | "main_road"
  | "narrow_alley_no_vehicle"
  | "foot_access_only"
  | "boat_required"
  | "other";
export type HouseStructure = "single_story_ground" | "two_story" | "stilt_house";
export type GoBagStatus = "ready" | "incomplete" | "none_urgent";
export type SurveyorRole =
  | "student_cofacilitator"
  | "registered_adm"
  | "local_leader"
  | "asm_apr"
  | "other";
export type MoodCategory =
  | "high_stress"
  | "depression_risk"
  | "suicide_risk"
  | "burnout_unresponsive"
  | "normal";

export interface VulnerableMember {
  memberId: string; // uuid, local key within the household
  // คำนำหน้าชื่อ — free text with suggestions (AutocompleteInput), not a
  // closed enum like the surveyor's own prefix (lib/namePrefixes.ts):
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
 * is never a reference into `members` — see StepCaregivers.tsx. */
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
    // filled from lib/currentUser.ts (a stand-in "session"). `userId` is what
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
  // standard Thai administrative-division dataset (lib/thaiAddress.ts) as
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
  // instead, managed on its own step (StepCaregivers.tsx).
  caregivers: Caregiver[];

  review: {
    status: ReviewStatus;
    reviewedBy: string | null;
    reviewedAt: string | null;
    rejectReason: string | null;
    // Per-section approval. ApproveDetail.tsx uses this to approve/reject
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

/** Display helper — firstName/lastName are stored separately (item 6), join them (plus prefix, if set) for anywhere that still shows one name. */
export function memberFullName(m: Pick<VulnerableMember, "firstName" | "lastName"> & Partial<Pick<VulnerableMember, "prefix">>): string {
  return `${m.prefix ? m.prefix + " " : ""}${m.firstName} ${m.lastName}`.trim();
}

export function surveyorFullName(s: Pick<Household["surveyor"], "firstName" | "lastName">): string {
  return `${s.firstName} ${s.lastName}`.trim();
}

export function caregiverFullName(c: Pick<Caregiver, "firstName" | "lastName">): string {
  return `${c.firstName} ${c.lastName}`.trim();
}

/**
 * A household list (Main.tsx's home screen, ApproveList.tsx's review queue)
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
 * ApproveDetail.tsx approves/rejects members one at a time, so "has this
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
 * householdDerivedReviewStatus and ApproveDetail.tsx's patchSection calls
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
