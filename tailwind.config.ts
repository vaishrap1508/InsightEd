import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Video Aesthetic Theme Tokens
        obsidian: {
          950: "#090A0D",
          900: "#0D0F13",
          850: "#121419",
          800: "#171A21",
          700: "#1E222B",
          600: "#272C38",
        },
        neonLime: {
          DEFAULT: "#D2F800",
          hover: "#C3E600",
          soft: "#D2F8001F",
        },
        electricIndigo: {
          DEFAULT: "#6C5CE7",
          soft: "#6C5CE726",
          dark: "#5843E4",
        },

        // InsightED Core Brand Palette (User Specified)
        insighted: {
          bgPrimary: "#F0F4F8",
          bgSecondary: "#D2DDD4",
          accentGreen: "#233E42",
          neutralGray: "#A1ACAC",
          darkGray: "#5E6161",
          black: "#010101",
        },

        // Sticky Note AI Insights Palette
        sticky: {
          lavender: { bg: "#EAE6FE", text: "#372A75", border: "#D4CCFC" },
          mint: { bg: "#D4F4E2", text: "#174E32", border: "#B5ECC9" },
          yellow: { bg: "#FEF0C3", text: "#694A08", border: "#FDE080" },
          peach: { bg: "#FFE4D6", text: "#712E14", border: "#FDC9B0" },
          skyblue: { bg: "#D8EEFD", text: "#19486A", border: "#B5E0FD" },
        },
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        "4xl": "32px",
        "5xl": "40px",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        "card-dark": "0 10px 30px -5px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.05)",
        "card-hover": "0 20px 40px -10px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(210, 248, 0, 0.2)",
        "neon-glow": "0 0 20px -3px rgba(210, 248, 0, 0.35)",
        "purple-glow": "0 0 20px -3px rgba(108, 92, 231, 0.4)",
        "sticky-soft": "0 10px 25px -4px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03)",
      },
    },
  },
  plugins: [],
};

export default config;
