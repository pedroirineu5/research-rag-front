import { heroui } from "@heroui/theme";

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--primary)",
          shadow: "var(--primary-shadow)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
        },

        success: "var(--success)",
        danger: "var(--danger)",
        attention: "var(--attention)",
        information: "var(--information)",

        background: "var(--background)",
        surface: "var(--surface)",
        card: "var(--card)",
        cardSolid: "var(--card-solid)",
        neutral: "var(--neutral)",
        buttonDark: "var(--button-dark)",

        text: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          contrast: "var(--contrast)",
        },

        blue: {
          900: "var(--blue-900)",
          800: "var(--blue-800)",
          700: "var(--blue-700)",
          600: "var(--blue-600)",
          500: "var(--blue-500)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        shimmer: {
          "0%, 100%": { backgroundPosition: "-100% 0" },
          "50%": { backgroundPosition: "100% 0" },
        },
        ripple: {
          "0%": { transform: "scale(0)", opacity: "0.5" },
          "100%": { transform: "scale(1)", opacity: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 8s infinite",
        ripple: "ripple 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
      },
      backgroundImage: {
        "auth-gradient":
          "radial-gradient(ellipse 80% 60% at 15% 15%, rgba(182,128,42,0.16), transparent 60%), radial-gradient(ellipse 70% 55% at 85% 85%, rgba(158,42,59,0.14), transparent 58%), linear-gradient(160deg, #f7f3eb 0%, #efe7d9 100%)",
        "auth-gradient-dark":
          "radial-gradient(ellipse 75% 55% at 18% 15%, rgba(217,72,91,0.18), transparent 58%), radial-gradient(ellipse 65% 50% at 85% 88%, rgba(226,179,94,0.14), transparent 55%), linear-gradient(160deg, #0d0b11 0%, #14101d 100%)",
        "primary-gradient":
          "linear-gradient(135deg, #9e2a3b 0%, #c04848 55%, #b6802a 100%)",
        "warning-gradient":
          "linear-gradient(133deg, #e5b34b -16.18%, #b6802a 98.53%)",
        "danger-gradient":
          "linear-gradient(133deg, #e54857 -16.18%, #9e2a3b 98.53%)",
        "background-gradient":
          "radial-gradient(ellipse 75% 55% at 15% 10%, rgba(217,72,91,0.09), transparent 60%), radial-gradient(ellipse 65% 50% at 88% 90%, rgba(226,179,94,0.08), transparent 58%), #0d0b11",
        "button-gradient":
          "linear-gradient(135deg, #b83245 0%, #d9485b 52%, #cf953d 100%)",
        "button-shadow-gradient":
          "0 10px 24px -6px rgba(217, 72, 91, 0.35), 0 4px 10px -4px rgba(226, 179, 94, 0.25)",
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
};

export default config;
