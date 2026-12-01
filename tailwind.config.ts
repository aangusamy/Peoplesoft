import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./lib/**/*.ts"],
  theme: {
    extend: {
      colors: {
        bg: "#09090b",
        panel: "#111114",
        raised: "#17171b",
        edge: "#232329",
        fg: "#ededf0",
        dim: "#a1a1aa",
        faint: "#6b6b75",
        brand: { DEFAULT: "#3b82f6", soft: "#60a5fa" },
        ok: "#4ade80",
        warn: "#fbbf24",
        bad: "#f87171",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { page: "72rem" },
    },
  },
  plugins: [],
};

export default config;
