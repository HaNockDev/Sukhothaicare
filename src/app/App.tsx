import { useEffect, useReducer, type ReactNode } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";

import { useDraftStore } from "@/stores/draft";
import { pullHouseholdReviewUpdates, pullAllHouseholdsForReviewer } from "@/db/households";
import { syncAll } from "@/services/sync";
import { hasSession, refreshProfile } from "@/services/auth";
import { getProfile, isReviewer } from "@/services/authProfile";
import Home from "@/screens/home/Home";
import Heatmap from "@/screens/heatmap/Heatmap";
import LocationStep from "@/screens/survey/household/LocationStep";
import HouseTypeStep from "@/screens/survey/household/HouseTypeStep";
import GoBagStep from "@/screens/survey/household/GoBagStep";
import PhotoStep from "@/screens/survey/household/PhotoStep";
import CaregiversStep from "@/screens/survey/household/CaregiversStep";
import Review from "@/screens/survey/Review";
import MemberInfoStep from "@/screens/survey/member/MemberInfoStep";
import MemberMedicalStep from "@/screens/survey/member/MemberMedicalStep";
import MemberRiskStep from "@/screens/survey/member/MemberRiskStep";
import MemberEvacStep from "@/screens/survey/member/MemberEvacStep";
import MemberMoodStep from "@/screens/survey/member/MemberMoodStep";
import ApproveList from "@/screens/review/ApproveList";
import HouseholdDetail from "@/screens/review/HouseholdDetail";
import Register from "@/screens/auth/Register";
import Login from "@/screens/auth/Login";
import ForgotPassword from "@/screens/auth/ForgotPassword";
import { RequireApprovedSurveyor, RequireReviewer } from "@/app/guards";
import AdminUsers from "@/screens/admin/AdminUsers";

/**
 * Fills the viewport edge to edge on phone, tablet and desktop alike.
 * Individual screens handle the mobile-vs-tablet layout split themselves via
 * the `tablet:` breakpoint (>= 768px — see tailwind.config.ts): single-column
 * wizard on a phone, master-detail / multi-column on an iPad.
 *
 * `banner` (the update banner) sits above the screens in normal flow, so it
 * pushes them down instead of covering a screen's header.
 */
export function App({ banner }: { banner?: ReactNode }) {
	const fontScale = useDraftStore((s) => s.fontScale);
	const [, rerender] = useReducer((n: number) => n + 1, 0);

	useEffect(() => {
		// Best-effort background sync: on load and whenever the device comes
		// back online. See services/sync.ts#syncAll — no-ops silently
		// if VITE_API_BASE_URL isn't configured (pure offline mode).
		// pullHouseholdReviewUpdates runs right after: it's the other half —
		// syncAll only sends local data up, so without this a household a
		// reviewer approved/rejected from another device stays stuck showing
		// "รอ sync" forever on the surveyor's own phone. See db/households.ts.
		// A reviewer account needs every household in the system pulled down
		// too (see db/households.ts#pullAllHouseholdsForReviewer) — without it, a
		// reviewer's own local IndexedDB only ever has whatever it happened to
		// survey itself, which for a real reviewer device is nothing at all.
		const syncThenPull = () => {
			syncAll().finally(() => {
				pullHouseholdReviewUpdates();
				if (isReviewer(getProfile())) pullAllHouseholdsForReviewer();
			});
		};

		syncThenPull();
		window.addEventListener("online", syncThenPull);

		// Best-effort: re-fetch the signed-in user so a profile field added
		// after someone last logged in (accessRole, when the admin panel
		// shipped) shows up without forcing them to log out and back in. The
		// nav reads the cached profile directly rather than through React
		// state, so a one-time rerender of the whole tree (only when something
		// actually changed) is what gets a newly-granted reviewer's admin tab
		// to show up, without a page reload that would interrupt a survey — see services/auth.ts#refreshProfile.
		if (hasSession()) {
			refreshProfile().then((changed) => {
				if (changed) rerender();
			});
		}

		return () => window.removeEventListener("online", syncThenPull);
	}, []);

	return (
		// `zoom` (not `fontSize`) is what actually makes the A-/A+ control work:
		// every screen sizes text with fixed-px Tailwind arbitrary values
		// (text-[13px] etc.), which ignore an ancestor's font-size entirely, so
		// the old `fontSize: "%"` approach had no visible effect. `zoom` scales
		// the whole rendered tree — text, spacing, buttons — uniformly.
		//
		// Bug fix (responsive/mobile horizontal scrollbar): `zoom` doesn't just
		// magnify this box's *content*, it magnifies the box's own rendered
		// size too. With width/height set to 100vw/100vh (literally "the real
		// viewport size"), zoom:1.15 made this div paint at 115% of the
		// viewport on every single screen — 15% of it always hanging off the
		// right/bottom edge, independent of whatever was inside. That's what
		// produced the horizontal scrollbar on mobile (and would have on
		// desktop too, just less noticeably, since desktop windows are wider
		// than their content). The fix: pre-shrink the box by 1/zoom *before*
		// zoom inflates it, so the two cancel out and it always renders at
		// exactly 100vw x 100vh, whatever fontScale is.
		<div
			className="flex flex-col overflow-hidden bg-white"
			style={{
				zoom: fontScale,
				width: `${100 / fontScale}vw`,
				height: `${100 / fontScale}vh`,
			}}
		>
			{banner}
			<div className="min-h-0 flex-1">
				<HashRouter>
					<Routes>
						<Route element={<Login />} path="/login" />
						<Route element={<ForgotPassword />} path="/forgot-password" />
						<Route element={<Register />} path="/register" />

						{/* Everything else needs a logged-in, approved surveyor — see
                RequireApprovedSurveyor, which redirects to /login or
                /register as appropriate. */}
						<Route element={<RequireApprovedSurveyor />}>
							<Route element={<Home />} path="/" />
							<Route element={<Heatmap />} path="/heatmap" />

							<Route element={<LocationStep />} path="/survey/pin" />
							<Route element={<HouseTypeStep />} path="/survey/house-type" />
							<Route element={<GoBagStep />} path="/survey/go-bag" />
							<Route element={<CaregiversStep />} path="/survey/caregivers" />
							<Route element={<PhotoStep />} path="/survey/photo" />
							<Route element={<Review />} path="/survey/review" />

							<Route element={<MemberInfoStep />} path="/survey/member/1/info" />
							<Route
								element={<MemberMedicalStep />}
								path="/survey/member/2/medical"
							/>
							<Route element={<MemberRiskStep />} path="/survey/member/3/risk" />
							<Route element={<MemberEvacStep />} path="/survey/member/4/evac" />
							<Route element={<MemberMoodStep />} path="/survey/member/5/mood" />

							{/* NOT reviewer-only: this is also every surveyor's only way to
                  view/edit a household's own data after the initial survey
                  (Home.tsx's household rows link here, on both mobile and
                  tablet) — HouseholdDetail.tsx itself hides the approve/reject
                  controls from a non-reviewer, it just isn't the whole
                  screen. Making this reviewer-only blocked surveyors from
                  reaching their own households at all, which broke the
                  "เพิ่ม/แก้ไข/ลบ ข้อมูลได้" a surveyor is supposed to keep. */}
							<Route element={<HouseholdDetail />} path="/approve/:id" />
						</Route>

						{/* Reviewer-only: approving/rejecting a submitted household (or a
                new อสม./อปพร. registration) is not a surveyor action — a
                surveyor can only add/edit/delete their own survey data (item
                5's explicit feedback). See RequireReviewer for the exact
                access check; BottomNav/SideRail also hide these tabs
                from a plain surveyor account, so this is defense-in-depth,
                not the only place this is enforced (the backend's own
                requireRole("reviewer") on these endpoints is the real
                boundary). The approve *queue* (/approve, listing every
                pending household) stays reviewer-only — a surveyor reaches
                one specific household only through their own home list,
                never this shared queue. */}
						<Route element={<RequireReviewer />}>
							<Route element={<ApproveList />} path="/approve" />
							<Route element={<AdminUsers />} path="/admin/users" />
						</Route>
					</Routes>
				</HashRouter>
			</div>
		</div>
	);
}
