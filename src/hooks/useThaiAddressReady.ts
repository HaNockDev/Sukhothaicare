import { useEffect, useState } from "react";

import { isThaiAddressLoaded, loadThaiAddress } from "@/utils/thaiAddress";

/**
 * Starts loading the Thai address dataset (once, cached) and returns true
 * when it is available. Components that read it synchronously
 * (listProvinces, findSubdistrict, ...) re-render when this flips.
 */
export function useThaiAddressReady(): boolean {
	const [ready, setReady] = useState(isThaiAddressLoaded());

	useEffect(() => {
		if (ready) return;
		let cancelled = false;
		const load = () => {
			loadThaiAddress().then(
				() => {
					if (!cancelled) setReady(true);
				},
				(e) => {
					// Stay not-ready (pickers stay disabled) and retry when the
					// connection comes back; a remount retries too.
					// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
					console.error("loading the Thai address data failed", e);
				}
			);
		};

		load();
		window.addEventListener("online", load);

		return () => {
			cancelled = true;
			window.removeEventListener("online", load);
		};
	}, [ready]);

	return ready;
}
