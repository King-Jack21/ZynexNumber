import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      colors: {
        ink: "#000000",
        paper: "#FFF8E7",
        zy: {
          yellow: "#FFD93D",
          red: "#FF4B4B",
          blue: "#4B7BFF",
          cream: "#FFF8E7",
          green: "#3DDC84",
        },
      },
      fontFamily: {
        display: ["'Archivo Black'", "system-ui", "sans-serif"],
        heading: ["'Space Grotesk'", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      borderWidth: {
        neo: "3px",
        "neo-lg": "4px",
      },
      boxShadow: {
        neo: "6px 6px 0 #000000",
        "neo-sm": "4px 4px 0 #000000",
        "neo-lg": "10px 10px 0 #000000",
        "neo-yellow": "6px 6px 0 #FFD93D",
        "neo-red": "6px 6px 0 #FF4B4B",
        "neo-blue": "6px 6px 0 #4B7BFF",
      },
      backgroundImage: {
        halftone:
          "radial-gradient(#000000 1.2px, transparent 1.2px)",
        "halftone-white":
          "radial-gradient(#ffffff 1.2px, transparent 1.2px)",
      },
      backgroundSize: {
        dots: "12px 12px",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-1deg)" },
          "50%": { transform: "rotate(1deg)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.25" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        wiggle: "wiggle 0.6s ease-in-out infinite",
        blink: "blink 1.2s ease-in-out infinite",
      },
      borderRadius: {
        neo: "14px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
