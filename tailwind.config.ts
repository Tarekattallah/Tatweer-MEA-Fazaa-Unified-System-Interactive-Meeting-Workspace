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
        tatweer: {
          navy: "#061838",
          navyMid: "#0A2351",
          navyLight: "#0D2D66",
          blue: "#0046B8",
          blueBright: "#0052CC",
          cyan: "#009CE6",
          gold: "#C99A2E",
          goldLight: "#E5B94B",
          emerald: "#0D9488",
          emeraldBright: "#10B981",
          canvas: "#F4F7FB",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "'Segoe UI'", "system-ui", "sans-serif"],
        arabic: ["'Tajawal'", "'Alexandria'", "'Segoe UI'", "sans-serif"],
        arabicHeading: ["'Alexandria'", "'Tajawal'", "'Segoe UI'", "sans-serif"],
      },
      boxShadow: {
        card: "0 6px 24px rgba(6, 24, 56, 0.06)",
        cardHover: "0 14px 36px rgba(6, 24, 56, 0.11)",
        hero: "0 20px 50px rgba(6, 24, 56, 0.24)",
      },
    },
  },
  plugins: [],
};

export default config;
