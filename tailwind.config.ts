import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { bg: "var(--bg)", panel: "var(--panel)", panel2: "var(--panel2)", line: "var(--line)", ink: "var(--text)", muted: "var(--muted)", accent: "var(--accent)", "accent-fg": "var(--accent-fg)", ok: "var(--ok)", err: "var(--err)", warn: "var(--warn)" },
    fontFamily: { mono: ["var(--font-mono)", "ui-monospace", "monospace"] },
  } },
  plugins: [],
};
export default config;
