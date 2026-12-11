import { useEffect, useReducer, type ReactNode } from "react";
import { HashRouter } from "react-router-dom";

import { useDraftStore } from "@/stores/draft";
import { pullHouseholdReviewUpdates, pullAllHouseholdsForReviewer } from "@/db/households";
import { syncAll } from "@/services/sync";
import { hasSession, refreshProfile } from "@/services/auth";
import { getProfile, isReviewer } from "@/services/authProfile";
import { AppRoutes } from "@/app/routes";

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
					<AppRoutes />
				</HashRouter>
			</div>
		</div>
	);
}
