import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./styles/index.css";

// `registerType: "autoUpdate"` (vite.config.ts) only checks for a new
// deploy at the moments the browser itself re-fetches this script — a
// fresh navigation/reload. A surveyor who leaves the installed PWA open
// (the normal case on a phone: no reason to force-quit it) can go a long
// time without that ever happening, so a feature or fix shipped while
// they're mid-session doesn't show up until something else makes them
// reload. Polling the registration for an update every few minutes closes
// that gap without changing what happens once one is found: autoUpdate
// still swaps it in and reloads on its own, same as before.
registerSW({
  immediate: true,
  onRegisteredSW(_swUrl, registration) {
    if (!registration) return;
    setInterval(() => {
      registration.update();
    }, 5 * 60 * 1000);
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
