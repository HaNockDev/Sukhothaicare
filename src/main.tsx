import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import UpdateBanner from "./components/UpdateBanner";
import { loadDraft as loadPersistedDraft } from "./lib/draftPersistence";
import { hydrateDraft, hasUnsavedDraft, flushDraftSave } from "./lib/store";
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
  if (
    hasUnsavedDraft() &&
    !window.confirm("มีแบบสำรวจที่ยังทำไม่เสร็จ ระบบบันทึกไว้แล้ว อัปเดตตอนนี้เลยไหม?")
  ) {
    return;
  }
  flushDraftSave();
  updateSW(true);
}

function Root() {
  const [needRefresh, setNeedRefresh] = React.useState(updateReady);
  React.useEffect(() => {
    const listener = () => setNeedRefresh(true);
    updateListeners.add(listener);
    if (updateReady) setNeedRefresh(true);
    return () => {
      updateListeners.delete(listener);
    };
  }, []);
  return (
    <>
      {needRefresh && <UpdateBanner onUpdate={onUpdate} />}
      <App />
    </>
  );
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
    (e) => console.error("loading saved draft failed; draft will not be saved this session", e)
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
  if (document.visibilityState === "hidden") flushDraftSave();
});
