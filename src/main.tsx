import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";

import App from "./App";
import UpdateBanner from "./components/UpdateBanner";
import { loadDraft as loadPersistedDraft } from "./lib/draftPersistence";
import { hydrateDraft, flushDraftSave } from "./lib/store";
import { confirmAndUpdate } from "./lib/updateFlow";
import "./styles/index.css";

const root = ReactDOM.createRoot(document.getElementById("root")!);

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
    setInterval(() => {
      registration.update();
    }, 5 * 60 * 1000);
  },
});

function onUpdate() {
  confirmAndUpdate(updateSW).catch((e) => {
    // eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
    console.error("applying the update failed", e);
  });
}

// Ask the browser not to evict IndexedDB (unsent surveys and photos) under
// storage pressure. Best-effort: unsupported or refused is fine.
navigator.storage?.persist?.().catch((e) => {
  // eslint-disable-next-line no-console -- intentional error log for failures that are otherwise swallowed
  console.error("persistent storage request failed", e);
});

// eslint-disable-next-line react-refresh/only-export-components -- moved in Task 7/8
function Root() {
  const [needRefresh, setNeedRefresh] = React.useState(updateReady);
  // ภายหลัง hides the banner for this session; the update still applies on
  // the next cold start.
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    const listener = () => setNeedRefresh(true);

    updateListeners.add(listener);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- catch an update that became ready before this effect subscribed
    if (updateReady) setNeedRefresh(true);

    return () => {
      updateListeners.delete(listener);
    };
  }, []);
  const banner =
    needRefresh && !dismissed ? <UpdateBanner onDismiss={() => setDismissed(true)} onUpdate={onUpdate} /> : null;

  return <App banner={banner} />;
}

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
      <React.StrictMode>
        <Root />
      </React.StrictMode>
    );
  });

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") void flushDraftSave();
});
