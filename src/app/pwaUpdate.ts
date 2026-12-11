import { registerSW } from "virtual:pwa-register";

import { confirmAndUpdate } from "@/services/updateFlow";

// `registerType: "prompt"` (vite.config.ts): a new service worker waits until
// the user taps อัปเดต, so an update never reloads the page mid-survey.
// Polling the registration every few minutes makes a long-open installed PWA
// notice a new deploy at all (the browser only re-checks on navigation).
// onNeedRefresh can fire before React mounts, so the flag lives at module
// level and Root reads it on mount.
let updateReady = false;
const updateListeners = new Set<() => void>();
const updateSW = registerSW({
	immediate: true,
	onNeedRefresh() {
		updateReady = true;
		updateListeners.forEach((fn) => fn());
	},
	onRegisteredSW(_swUrl, registration) {
		if (!registration) return;
		setInterval(
			() => {
				registration.update();
			},
			5 * 60 * 1000
		);
	},
});

export function isUpdateReady() {
	return updateReady;
}

/** Subscribe to "a new version is ready"; returns the unsubscribe function. */
export function subscribeUpdateReady(listener: () => void) {
	updateListeners.add(listener);

	return () => {
		updateListeners.delete(listener);
	};
}

export function applyUpdate() {
	confirmAndUpdate(updateSW).catch((e) => {
		// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
		console.error("applying the update failed", e);
	});
}
