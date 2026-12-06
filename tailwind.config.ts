import type { Config } from "tailwindcss";

// Design tokens taken directly from the approved Design canvas
// (https://claude.ai/artifact/R25BXUheZ1UyAqZycEJWaF) — keep in sync with it.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Text"',
          '"Noto Sans Thai"',
          "sans-serif",
        ],
      },
      colors: {
        brand: "#C9972C", // logo / identity only — never on buttons
        primary: {
          DEFAULT: "#0A6CBF",
          tint: "#EAF3FB",
        },
        pending: {
          bg: "#FEF3C7",
          text: "#92400E",
        },
        success: {
          bg: "#DCFCE7",
          DEFAULT: "#15803D",
        },
        danger: {
          bg: "#FEE2E2",
          DEFAULT: "#DC2626",
          text: "#C62828",
        },
        riskHigh: "#CA8A04",
        ink: {
          900: "#1C1C1E",
          700: "#3A3A3C",
          500: "#6E6E73",
          400: "#8E8E93",
          200: "#D1D1D6",
          100: "#E5E5EA",
          50: "#F2F2F7",
        },
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06)",
      },
      screens: {
        tablet: "768px", // iPad portrait and up -> master-detail layouts kick in
      },
    },
  },
  plugins: [],
} satisfies Config;
