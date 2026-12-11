import type { SurveyorRole } from "@/types/surveyor";

import { getProfile, isApproved } from "@/services/authProfile";
import { findSubdistrict, loadThaiAddress } from "@/utils/thaiAddress";

/**
 * The Register screen now owns real account state (services/authProfile.ts):
 * sign up → pending → admin-approved, stored on-device until there's a
 * real backend for it. This module just adapts that shape to what the
 * survey screens want — they only ever call `getCurrentSurveyor()` and
 * don't need to know that it's reading localStorage today.
 *
 * app/App.tsx gates every survey/approve route behind having an approved
 * profile (redirects to /register otherwise), so in practice this should
 * never return null where it's called from — but the type stays honest
 * about it instead of asserting.
 */
export interface CurrentSurveyor {
	userId: string;
	firstName: string;
	lastName: string;
	defaultRole: SurveyorRole;
	phone: string;
	lineId: string;
	address: string;
}

export async function getCurrentSurveyor(): Promise<CurrentSurveyor | null> {
	const profile = getProfile();

	if (!isApproved(profile)) return null;
	// The subdistrict name comes from the on-demand address dataset. If it
	// cannot load, keep the free-text address and drop only the ต. part.
	let addressReady = true;

	try {
		await loadThaiAddress();
	} catch (e) {
		addressReady = false;
		// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
		console.error("address data failed to load; prefilling without the subdistrict", e);
	}
	// Register.tsx now stores address split into free text + จังหวัด/อำเภอ/
	// ตำบล codes (see authProfile.ts), same shape as a household's own
	// address — join it back into one display string for the places (like
	// this autofill) that just want "the surveyor's address" as text.
	const sub = addressReady
		? findSubdistrict(profile.provinceCode, profile.districtCode, profile.subdistrictCode)
		: undefined;
	const address = [profile.addressText, sub ? `ต.${sub.name}` : null].filter(Boolean).join(" ");

	return {
		userId: profile.userId,
		firstName: profile.firstName,
		lastName: profile.lastName,
		defaultRole: profile.role,
		phone: profile.phone,
		lineId: profile.lineId,
		address,
	};
}
