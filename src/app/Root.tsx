import { useEffect, useState } from "react";

import { App } from "@/app/App";
import { isUpdateReady, subscribeUpdateReady, applyUpdate } from "@/app/pwaUpdate";
import { UpdateBanner } from "@/components/layout/UpdateBanner";

export function Root() {
	const [needRefresh, setNeedRefresh] = useState(isUpdateReady());
	// ภายหลัง hides the banner for this session; the update still applies on
	// the next cold start.
	const [dismissed, setDismissed] = useState(false);

	useEffect(() => {
		const unsubscribe = subscribeUpdateReady(() => setNeedRefresh(true));

		// eslint-disable-next-line react-hooks/set-state-in-effect -- catch an update that became ready before this effect subscribed
		if (isUpdateReady()) setNeedRefresh(true);

		return unsubscribe;
	}, []);
	const banner =
		needRefresh && !dismissed ? (
			<UpdateBanner onDismiss={() => setDismissed(true)} onUpdate={applyUpdate} />
		) : null;

	return <App banner={banner} />;
}
