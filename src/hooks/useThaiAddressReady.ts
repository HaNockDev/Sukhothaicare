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

		loadThaiAddress().then(() => {
			if (!cancelled) setReady(true);
		});

		return () => {
			cancelled = true;
		};
	}, [ready]);

	return ready;
}
