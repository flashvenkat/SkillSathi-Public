import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#FAF6EE",
          card: "#FFFDF9",
          muted: "#F2EADF",
          border: "#E2D7C5",
        },
        ink: {
          DEFAULT: "#1E1B18",
          muted: "#574F47",
          subtle: "#786E64",
        },
        terracotta: {
          DEFAULT: "#C24E2D",
          hover: "#A53F22",
          soft: "#FCEEE9",
          border: "#EABFB2",
        },
        forest: {
          DEFAULT: "#265C42",
          soft: "#EBF5EF",
          border: "#B7D9C6",
        },
        ochre: {
          DEFAULT: "#9A6315",
          soft: "#FDF4E3",
          border: "#EBD3A5",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "Noto Sans",
          "Noto Sans Devanagari",
          "Noto Sans Telugu",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
