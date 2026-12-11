/** Route path strings. The values are the app's URLs: never change them. */
export const PATHS = {
	login: "/login",
	forgotPassword: "/forgot-password",
	register: "/register",
	home: "/",
	heatmap: "/heatmap",
	surveyPin: "/survey/pin",
	surveyHouseType: "/survey/house-type",
	surveyGoBag: "/survey/go-bag",
	surveyCaregivers: "/survey/caregivers",
	surveyPhoto: "/survey/photo",
	surveyReview: "/survey/review",
	memberInfo: "/survey/member/1/info",
	memberMedical: "/survey/member/2/medical",
	memberRisk: "/survey/member/3/risk",
	memberEvac: "/survey/member/4/evac",
	memberMood: "/survey/member/5/mood",
	approveDetail: "/approve/:id",
	/** Alias of approveDetail: same screen, same guard. */
	householdDetail: "/households/:id",
	approveList: "/approve",
	adminUsers: "/admin/users",
} as const;
