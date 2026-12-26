import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        pegasus: {
          bg: "#0a0d12",
          panel: "#111720",
          line: "#1e2733",
          text: "#e6edf3",
          muted: "#8b98a9",
          accent: "#4fd1c5",
          danger: "#f56565",
          warn: "#ecc94b",
          ok: "#48bb78"
        }
      },
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;
