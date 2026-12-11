import type { Config } from "tailwindcss";

/** "Orbit" theme: deep navy surfaces, light type, cobalt accents, one colour per lifecycle lane. */
const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./lib/**/*.ts"],
  theme: {
    extend: {
      colors: {
        page: "#070D1A", // page background
        paper: "#0A1222", // alternate sections
        surface: "#0E1830", // cards, inputs, menus
        ink: "#F2F5FB", // headings, primary text
        body: "#C2CBDC", // paragraphs
        muted: "#8E9AB2", // secondary text
        line: "#1B2741", // hairlines
        "line-strong": "#2B3A58",
        cobalt: {
          DEFAULT: "#7A9DFF", // links, icons, accents on dark
          dark: "#2F5BEA", // buttons (white text)
          deep: "#2449C4",
          soft: "#142250",
          light: "#AFC3FF",
        },
        lane: { build: "#4C7DFF", understand: "#2BB5A0", run: "#F2A93B" },
        navy: { DEFAULT: "#050A14", raised: "#0B1428", line: "#1B2741" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { page: "97.5rem" },
      boxShadow: {
        hair: "0 1px 2px rgba(0, 0, 0, 0.3)",
        lift: "0 16px 40px -18px rgba(0, 0, 0, 0.7)",
        window: "0 30px 70px -28px rgba(0, 0, 0, 0.8)",
      },
      keyframes: {
        orbit: { to: { transform: "rotate(360deg)" } },
        "orbit-rev": { to: { transform: "rotate(-360deg)" } },
        fadein: { from: { opacity: "0", transform: "scale(.97)" }, to: { opacity: "1", transform: "none" } },
        pulse2: { "0%,100%": { opacity: ".35" }, "50%": { opacity: "1" } },
      },
      animation: {
        orbit: "orbit 90s linear infinite",
        "orbit-rev": "orbit-rev 90s linear infinite",
        "orbit-fast": "orbit 14s linear infinite",
        "orbit-slow-rev": "orbit-rev 140s linear infinite",
        fadein: "fadein .45s ease-out both",
        pulse2: "pulse2 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
