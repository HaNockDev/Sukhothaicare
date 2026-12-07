import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// SukhothaiCare อสม. Survey App — offline-first PWA, responsive mobile + tablet/iPad.
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      // Registered explicitly in main.tsx instead (so it can also poll for
      // updates while the app stays open) — injectRegister:false stops
      // vite-plugin-pwa from additionally auto-injecting its own
      // registerSW.js script tag, which would register the SW a second
      // time alongside it.
      injectRegister: false,
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "Sukhothaicare - กลุ่มเปราะบาง",
        short_name: "Sukhothaicare",
        description: "แอปสำรวจและบันทึกข้อมูลกลุ่มเปราะบาง สำหรับ อสม./อปพร. จังหวัดสุโขทัย (ทำงานได้แบบออฟไลน์)",
        theme_color: "#0A6CBF",
        background_color: "#F2F2F7",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
      },
    }),
  ],
});
