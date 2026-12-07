import { useEffect } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { useDraftStore } from "./lib/store";
import { trySyncPendingHouseholds } from "./lib/db";
import { hasSession, refreshProfile } from "./lib/auth";
import Main from "./screens/Main";
import Heatmap from "./screens/Heatmap";
import Step2Pin from "./screens/household/Step2Pin";
import Step3HouseType from "./screens/household/Step3HouseType";
import Step4GoBag from "./screens/household/Step4GoBag";
import Step5Photo from "./screens/household/Step5Photo";
import StepCaregivers from "./screens/household/StepCaregivers";
import Review from "./screens/household/Review";
import Member1Info from "./screens/member/Member1Info";
import Member2Medical from "./screens/member/Member2Medical";
import Member3Risk from "./screens/member/Member3Risk";
import Member4Evac from "./screens/member/Member4Evac";
import Member5Mood from "./screens/member/Member5Mood";
import ApproveList from "./screens/approve/ApproveList";
import ApproveDetail from "./screens/approve/ApproveDetail";
import Register from "./screens/Register";
import Login from "./screens/Login";
import ForgotPassword from "./screens/ForgotPassword";
import { RequireApprovedSurveyor } from "./components/RequireApprovedSurveyor";
import { RequireReviewer } from "./components/RequireReviewer";
import AdminUsers from "./screens/admin/AdminUsers";

/**
 * Fills the viewport edge to edge on phone, tablet and desktop alike.
 * Individual screens handle the mobile-vs-tablet layout split themselves via
 * the `tablet:` breakpoint (>= 768px — see tailwind.config.ts): single-column
 * wizard on a phone, master-detail / multi-column on an iPad.
 */
export default function App() {
  const fontScale = useDraftStore((s) => s.fontScale);

  useEffect(() => {
    // Best-effort background sync: on load and whenever the device comes
    // back online. See lib/db.ts#trySyncPendingHouseholds — no-ops silently
    // if VITE_API_BASE_URL isn't configured (pure offline mode).
    trySyncPendingHouseholds();
    window.addEventListener("online", trySyncPendingHouseholds);

    // Best-effort: re-fetch the signed-in user so a profile field added
    // after someone last logged in (accessRole, when the admin panel
    // shipped) shows up without forcing them to log out and back in. The
    // nav reads the cached profile directly rather than through React
    // state, so a one-time reload (only when something actually changed)
    // is what actually gets a newly-granted reviewer's admin tab to show
    // up — see lib/auth.ts#refreshProfile.
    if (hasSession()) {
      refreshProfile().then((changed) => {
        if (changed) window.location.reload();
      });
    }

    return () => window.removeEventListener("online", trySyncPendingHouseholds);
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
      className="bg-white overflow-hidden"
      style={{ zoom: fontScale, width: `${100 / fontScale}vw`, height: `${100 / fontScale}vh` }}
    >
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/register" element={<Register />} />

          {/* Everything else needs a logged-in, approved surveyor — see
              RequireApprovedSurveyor, which redirects to /login or
              /register as appropriate. */}
          <Route element={<RequireApprovedSurveyor />}>
            <Route path="/" element={<Main />} />
            <Route path="/heatmap" element={<Heatmap />} />

            <Route path="/survey/pin" element={<Step2Pin />} />
            <Route path="/survey/house-type" element={<Step3HouseType />} />
            <Route path="/survey/go-bag" element={<Step4GoBag />} />
            <Route path="/survey/caregivers" element={<StepCaregivers />} />
            <Route path="/survey/photo" element={<Step5Photo />} />
            <Route path="/survey/review" element={<Review />} />

            <Route path="/survey/member/1/info" element={<Member1Info />} />
            <Route path="/survey/member/2/medical" element={<Member2Medical />} />
            <Route path="/survey/member/3/risk" element={<Member3Risk />} />
            <Route path="/survey/member/4/evac" element={<Member4Evac />} />
            <Route path="/survey/member/5/mood" element={<Member5Mood />} />
          </Route>

          {/* Reviewer-only: approving/rejecting a submitted household (or a
              new อสม./อปพร. registration) is not a surveyor action — a
              surveyor can only add/edit/delete their own survey data (item
              5's explicit feedback). See RequireReviewer for the exact
              access check; BottomNav/TabletSidebar also hide these tabs
              from a plain surveyor account, so this is defense-in-depth,
              not the only place this is enforced (the backend's own
              requireRole("reviewer") on these endpoints is the real
              boundary). */}
          <Route element={<RequireReviewer />}>
            <Route path="/approve" element={<ApproveList />} />
            <Route path="/approve/:id" element={<ApproveDetail />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Route>
        </Routes>
      </HashRouter>
    </div>
  );
}
