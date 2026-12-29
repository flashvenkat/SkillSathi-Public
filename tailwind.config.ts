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
          DEFAULT: "#F8F4EC",
          card: "#FFFFFF",
          muted: "#F1EAE0",
          border: "#E4DBCC",
        },
        ink: {
          DEFAULT: "#181D27",
          muted: "#4B505C",
          subtle: "#5B606B",
        },
        terracotta: {
          DEFAULT: "#B94624",
          hover: "#9C381B",
          soft: "#FBF0EC",
          border: "#E7B7A6",
        },
        forest: {
          DEFAULT: "#1D5B43",
          soft: "#EDF6F1",
          border: "#B2D7C4",
        },
        ochre: {
          DEFAULT: "#7F4F0D",
          soft: "#FDF5E6",
          border: "#E9CFA0",
        },
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "var(--font-devanagari)",
          "var(--font-telugu)",
          "var(--font-tamil)",
          "var(--font-kannada)",
          "var(--font-malayalam)",
          "var(--font-bengali)",
          "var(--font-gujarati)",
          "var(--font-gurmukhi)",
          "var(--font-oriya)",
          "Georgia",
          "serif",
        ],
        sans: [
          "var(--font-sans)",
          "Noto Sans",
          "var(--font-devanagari)",
          "var(--font-telugu)",
          "var(--font-tamil)",
          "var(--font-kannada)",
          "var(--font-malayalam)",
          "var(--font-bengali)",
          "var(--font-gujarati)",
          "var(--font-gurmukhi)",
          "var(--font-oriya)",
          "system-ui",
          "sans-serif",
        ],
        devanagari: ["var(--font-devanagari)", "Noto Sans Devanagari", "sans-serif"],
        telugu: ["var(--font-telugu)", "Noto Sans Telugu", "sans-serif"],
        tamil: ["var(--font-tamil)", "Noto Sans Tamil", "sans-serif"],
        kannada: ["var(--font-kannada)", "Noto Sans Kannada", "sans-serif"],
        malayalam: ["var(--font-malayalam)", "Noto Sans Malayalam", "sans-serif"],
        bengali: ["var(--font-bengali)", "Noto Sans Bengali", "sans-serif"],
        gujarati: ["var(--font-gujarati)", "Noto Sans Gujarati", "sans-serif"],
        gurmukhi: ["var(--font-gurmukhi)", "Noto Sans Gurmukhi", "sans-serif"],
        oriya: ["var(--font-oriya)", "Noto Sans Oriya", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
