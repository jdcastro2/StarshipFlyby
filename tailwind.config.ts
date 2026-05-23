import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        flag: "#FFD400",
        tile: "#0d0d10",
        hull: "#cfd4dc",
      },
      animation: {
        flicker: "flicker 0.12s infinite",
        flagWave: "flagWave 1.4s ease-in-out infinite",
      },
      keyframes: {
        flicker: {
          "0%,100%": { opacity: "1", transform: "scaleY(1)" },
          "50%": { opacity: "0.75", transform: "scaleY(1.15)" },
        },
        flagWave: {
          "0%,100%": { transform: "skewY(-2deg)" },
          "50%": { transform: "skewY(3deg)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
