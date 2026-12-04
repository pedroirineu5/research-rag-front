import { colors, heroui } from "@heroui/theme";

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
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
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      keyframes: {
        shimmer: {
          "0%, 100%": { backgroundPosition: "-100% 0" },
          "50%": { backgroundPosition: "100% 0" },
        },
        ripple: {
          "0%":   { transform: "scale(0)", opacity: "0.5" },
          "100%": { transform: "scale(1)", opacity: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 8s infinite",
        ripple: "ripple 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
      },
      backgroundImage: {
        "auth-gradient":
          "linear-gradient(to bottom right, rgba(176,205,255,0.68), rgba(242,246,252,0.68), rgba(242,246,252,0.68), rgba(176,205,255,0.68))",
        "auth-gradient-dark":
          "linear-gradient(to bottom right, rgba(2,9,45,0.88), rgba(28,41,112,0.68), rgba(25,40,121,0.68), rgba(10,15,42,0.98))",
        "primary-gradient":
          "linear-gradient(90deg, var(--Primary-color, #07449B) 0%, #06204B 100%)",
        "warning-gradient":
          "linear-gradient(133deg, var(--Alert, #F4C542) -16.18%, var(--Secundary-color, #FC9902) 98.53%);",
        "danger-gradient":
          "linear-gradient(133deg, #FF6A6E -16.18%, #B71115 98.53%);",
        "background-gradient":
          "linear-gradient(90deg, #02092D 0%, #08124A 50%, #02071F 100%)",
        "button-gradient":
          "linear-gradient(90deg, #155dfc 0%, #00b8db 100%);",
        "button-shadow-gradient":
          "0 10px 15px -3px rgba(43, 127, 255, 0.30), 0 4px 6px -4px rgba(43, 127, 255, 0.30);",
      },
    },
  },
  darkMode: "class",
  plugins: [heroui()],
};

export default config;
