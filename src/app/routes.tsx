import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import { RequireApprovedSurveyor, RequireReviewer } from "@/app/guards";
import { PATHS } from "@/app/paths";
import { RouteErrorBoundary } from "@/components/layout/RouteErrorBoundary";

// Every screen is its own chunk, fetched when its route is first visited.
const Login = lazy(() => import("@/screens/auth/Login"));
const ForgotPassword = lazy(() => import("@/screens/auth/ForgotPassword"));
const Register = lazy(() => import("@/screens/auth/Register"));
const Home = lazy(() => import("@/screens/home/Home"));
const Heatmap = lazy(() => import("@/screens/heatmap/Heatmap"));
const LocationStep = lazy(() => import("@/screens/survey/household/LocationStep"));
const HouseTypeStep = lazy(() => import("@/screens/survey/household/HouseTypeStep"));
const GoBagStep = lazy(() => import("@/screens/survey/household/GoBagStep"));
const CaregiversStep = lazy(() => import("@/screens/survey/household/CaregiversStep"));
const PhotoStep = lazy(() => import("@/screens/survey/household/PhotoStep"));
const Review = lazy(() => import("@/screens/survey/Review"));
const MemberInfoStep = lazy(() => import("@/screens/survey/member/MemberInfoStep"));
const MemberMedicalStep = lazy(() => import("@/screens/survey/member/MemberMedicalStep"));
const MemberRiskStep = lazy(() => import("@/screens/survey/member/MemberRiskStep"));
const MemberEvacStep = lazy(() => import("@/screens/survey/member/MemberEvacStep"));
const MemberMoodStep = lazy(() => import("@/screens/survey/member/MemberMoodStep"));
const ApproveList = lazy(() => import("@/screens/review/ApproveList"));
const HouseholdDetail = lazy(() => import("@/screens/review/HouseholdDetail"));
const AdminUsers = lazy(() => import("@/screens/admin/AdminUsers"));
const DesignSystemPage = import.meta.env.DEV ? lazy(() => import("@/dev/DesignSystemPage")) : null;

function RouteFallback() {
	return (
		<div className="flex h-full items-center justify-center bg-white">
			<div
				aria-label="กำลังโหลด"
				className="h-8 w-8 animate-spin rounded-full border-[3px] border-ink-100 border-t-primary"
				role="status"
			/>
		</div>
	);
}

export function AppRoutes() {
	return (
		<RouteErrorBoundary>
			<Suspense fallback={<RouteFallback />}>
				<Routes>
					{DesignSystemPage && (
						<Route element={<DesignSystemPage />} path="/dev/design" />
					)}
					<Route element={<Login />} path={PATHS.login} />
					<Route element={<ForgotPassword />} path={PATHS.forgotPassword} />
					<Route element={<Register />} path={PATHS.register} />

					{/* Everything else needs a logged-in, approved surveyor — see
                RequireApprovedSurveyor, which redirects to /login or
                /register as appropriate. */}
					<Route element={<RequireApprovedSurveyor />}>
						<Route element={<Home />} path={PATHS.home} />
						<Route element={<Heatmap />} path={PATHS.heatmap} />

						<Route element={<LocationStep />} path={PATHS.surveyPin} />
						<Route element={<HouseTypeStep />} path={PATHS.surveyHouseType} />
						<Route element={<GoBagStep />} path={PATHS.surveyGoBag} />
						<Route element={<CaregiversStep />} path={PATHS.surveyCaregivers} />
						<Route element={<PhotoStep />} path={PATHS.surveyPhoto} />
						<Route element={<Review />} path={PATHS.surveyReview} />

						<Route element={<MemberInfoStep />} path={PATHS.memberInfo} />
						<Route element={<MemberMedicalStep />} path={PATHS.memberMedical} />
						<Route element={<MemberRiskStep />} path={PATHS.memberRisk} />
						<Route element={<MemberEvacStep />} path={PATHS.memberEvac} />
						<Route element={<MemberMoodStep />} path={PATHS.memberMood} />

						{/* NOT reviewer-only: this is also every surveyor's only way to
                  view/edit a household's own data after the initial survey
                  (Home.tsx's household rows link here, on both mobile and
                  tablet) — HouseholdDetail.tsx itself hides the approve/reject
                  controls from a non-reviewer, it just isn't the whole
                  screen. Making this reviewer-only blocked surveyors from
                  reaching their own households at all, which broke the
                  "เพิ่ม/แก้ไข/ลบ ข้อมูลได้" a surveyor is supposed to keep.
                  /households/:id is an alias of /approve/:id: same screen,
                  same guard. */}
						<Route element={<HouseholdDetail />} path={PATHS.approveDetail} />
						<Route element={<HouseholdDetail />} path={PATHS.householdDetail} />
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
						<Route element={<ApproveList />} path={PATHS.approveList} />
						<Route element={<AdminUsers />} path={PATHS.adminUsers} />
					</Route>
				</Routes>
			</Suspense>
		</RouteErrorBoundary>
	);
}
