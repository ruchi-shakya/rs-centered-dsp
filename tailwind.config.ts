import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Geist Sans", "system-ui", "sans-serif"],
      },
      colors: {
        page: "#F7F8FA",
        sidebar: "#1A1A18",
        brand: "#378ADD",
        success: "#1D9E75",
        warning: "#F59E0B",
        danger: "#EF4444",
        draft: "#8B5CF6",
        border: "#E4E3DC",
        muted: "#6B7280",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
} satisfies Config;
