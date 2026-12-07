import { useEffect } from "react";
import { HashRouter, Routes, Route } from "react-router-dom";
import { useDraftStore } from "./lib/store";
import { trySyncPendingHouseholds } from "./lib/db";
import Main from "./screens/Main";
import Heatmap from "./screens/Heatmap";
import Step1Surveyor from "./screens/household/Step1Surveyor";
import Step2Pin from "./screens/household/Step2Pin";
import Step3HouseType from "./screens/household/Step3HouseType";
import Step4GoBag from "./screens/household/Step4GoBag";
import Step5Photo from "./screens/household/Step5Photo";
import Review from "./screens/household/Review";
import Member1Info from "./screens/member/Member1Info";
import Member2Medical from "./screens/member/Member2Medical";
import Member3Risk from "./screens/member/Member3Risk";
import Member4Evac from "./screens/member/Member4Evac";
import Member5Mood from "./screens/member/Member5Mood";
import ApproveList from "./screens/approve/ApproveList";
import ApproveDetail from "./screens/approve/ApproveDetail";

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
    return () => window.removeEventListener("online", trySyncPendingHouseholds);
  }, []);

  return (
    // `zoom` (not `fontSize`) is what actually makes the A-/A+ control work:
    // every screen sizes text with fixed-px Tailwind arbitrary values
    // (text-[13px] etc.), which ignore an ancestor's font-size entirely, so
    // the old `fontSize: "%"` approach had no visible effect. `zoom` scales
    // the whole rendered tree — text, spacing, buttons — uniformly.
    <div className="h-screen w-screen bg-white overflow-hidden" style={{ zoom: fontScale }}>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Main />} />
          <Route path="/heatmap" element={<Heatmap />} />

          <Route path="/survey/surveyor" element={<Step1Surveyor />} />
          <Route path="/survey/pin" element={<Step2Pin />} />
          <Route path="/survey/house-type" element={<Step3HouseType />} />
          <Route path="/survey/go-bag" element={<Step4GoBag />} />
          <Route path="/survey/photo" element={<Step5Photo />} />
          <Route path="/survey/review" element={<Review />} />

          <Route path="/survey/member/1/info" element={<Member1Info />} />
          <Route path="/survey/member/2/medical" element={<Member2Medical />} />
          <Route path="/survey/member/3/risk" element={<Member3Risk />} />
          <Route path="/survey/member/4/evac" element={<Member4Evac />} />
          <Route path="/survey/member/5/mood" element={<Member5Mood />} />

          <Route path="/approve" element={<ApproveList />} />
          <Route path="/approve/:id" element={<ApproveDetail />} />
        </Routes>
      </HashRouter>
    </div>
  );
}
