import path from "node:path";

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// SukhothaiCare อสม. Survey App — offline-first PWA, responsive mobile + tablet/iPad.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      // Registered explicitly in main.tsx instead (so it can also poll for
      // updates while the app stays open) — injectRegister:false stops
      // vite-plugin-pwa from additionally auto-injecting its own
      // registerSW.js script tag, which would register the SW a second
      // time alongside it.
      injectRegister: false,
      includeAssets: ["favicon.png", "apple-touch-icon.png", "pwa-192.png", "pwa-512.png", "pwa-maskable-512.png"],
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
          { src: "pwa-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/[abc]?\.?tile\.openstreetmap\.org\//,
            handler: "CacheFirst",
            // Both tile layers request with crossOrigin="anonymous" and OSM
            // answers with Access-Control-Allow-Origin: *, so only real 200s
            // are cached; opaque (status 0) responses are padded to several
            // MB of quota each, and that quota is shared with IndexedDB.
            // purgeOnQuotaError drops this cache first if storage runs out.
            options: {
              cacheName: "osm-tiles",
              expiration: { maxEntries: 800, maxAgeSeconds: 2592000, purgeOnQuotaError: true },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    // The Thai address dataset chunk is ~600 kB raw (~85 kB gzip). Screens
    // import it synchronously, so it cannot be split further.
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        // Split libraries and the Thai address dataset out of the app chunk so
        // each file stays under 500 kB and caches separately across deploys.
        manualChunks(id) {
          if (id.includes("thaiAddress.json")) return "thai-address";
          if (id.includes("node_modules")) return "vendor";
        },
      },
    },
  },
});
