import { StrictMode } from "react";
import ReactDOM from "react-dom/client";

import { Root } from "@/app/Root";
import { loadDraft as loadPersistedDraft } from "@/db/drafts";
import { hydrateDraft, flushDraftSave } from "@/stores/draft";
import { initSquircleMode } from "@/utils/squircle";
// Imported for its side effect: it sets the saved font size on <html> before the first render.
import "@/stores/settings";
import "@/styles/index.css";

initSquircleMode(location.search);

const root = ReactDOM.createRoot(document.getElementById("root")!);

// Ask the browser not to evict IndexedDB (unsent surveys and photos) under
// storage pressure. Best-effort: unsupported or refused is fine.
navigator.storage?.persist?.().catch((e) => {
	// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
	console.error("persistent storage request failed", e);
});

// Restore the saved draft before the first render, but never wait forever.
// On error or timeout, render with an empty in-memory draft and leave
// persistence off for the session (hydrateDraft is never called), so an
// unread stored draft cannot be overwritten or deleted.
const DRAFT_LOAD_TIMEOUT_MS = 3000;
let timer: ReturnType<typeof setTimeout>;

Promise.race([
	loadPersistedDraft(),
	new Promise<never>((_, reject) => {
		timer = setTimeout(() => reject(new Error("draft load timed out")), DRAFT_LOAD_TIMEOUT_MS);
	}),
])
	.then(
		(saved) => hydrateDraft(saved),
		(e) => {
			// eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
			console.error("loading saved draft failed; draft will not be saved this session", e);
		}
	)
	.finally(() => {
		clearTimeout(timer);
		root.render(
			<StrictMode>
				<Root />
			</StrictMode>
		);
	});

document.addEventListener("visibilitychange", () => {
	if (document.visibilityState === "hidden") void flushDraftSave();
});
