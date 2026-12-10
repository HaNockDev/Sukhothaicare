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
let showBanner: () => void = () => {};
const updateSW = registerSW({
  immediate: true,
  onNeedRefresh() {
    showBanner();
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
  const [needRefresh, setNeedRefresh] = React.useState(false);
  showBanner = () => setNeedRefresh(true);
  return (
    <>
      {needRefresh && <UpdateBanner onUpdate={onUpdate} />}
      <App />
    </>
  );
}

// Restore the saved draft before the first render. If IndexedDB is broken,
// render with an empty draft rather than blocking the app.
loadPersistedDraft()
  .catch((e) => {
    console.error("loading saved draft failed", e);
    return undefined;
  })
  .then((saved) => {
    hydrateDraft(saved);
    root.render(
      <React.StrictMode>
        <Root />
      </React.StrictMode>
    );
  });

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushDraftSave();
});
