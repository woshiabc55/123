/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        abyss: {
          900: "#05070f",
          800: "#0a0e1a",
          700: "#0f1626",
          600: "#16203a",
          500: "#1e2c4d",
        },
        neon: {
          cyan: "#00d4ff",
          blue: "#2e7fff",
          magenta: "#ff2e63",
          gold: "#ffd166",
          violet: "#8b5cf6",
          jade: "#22d3a6",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', '"Rajdhani"', "system-ui", "sans-serif"],
        tech: ['"Rajdhani"', '"Orbitron"', "system-ui", "sans-serif"],
        sans: ['"Noto Sans SC"', '"Rajdhani"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(0, 212, 255, 0.4), 0 0 40px rgba(0, 212, 255, 0.2)",
        "glow-cyan": "0 0 20px rgba(0, 212, 255, 0.4), 0 0 40px rgba(0, 212, 255, 0.2)",
        "glow-magenta": "0 0 20px rgba(255, 46, 99, 0.4), 0 0 40px rgba(255, 46, 99, 0.2)",
        "glow-gold": "0 0 20px rgba(255, 209, 102, 0.4), 0 0 40px rgba(255, 209, 102, 0.2)",
        "glow-violet": "0 0 20px rgba(139, 92, 246, 0.4), 0 0 40px rgba(139, 92, 246, 0.2)",
        "glow-jade": "0 0 20px rgba(34, 211, 166, 0.4), 0 0 40px rgba(34, 211, 166, 0.2)",
        panel: "inset 0 0 0 1px rgba(0, 212, 255, 0.15), 0 8px 32px rgba(0, 0, 0, 0.6)",
      },
      backgroundImage: {
        "grid-glow":
          "linear-gradient(rgba(0,212,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.06) 1px, transparent 1px)",
        "radial-fade":
          "radial-gradient(circle at center, rgba(0,212,255,0.15) 0%, transparent 70%)",
        "scanline":
          "repeating-linear-gradient(0deg, rgba(0,212,255,0.04) 0px, rgba(0,212,255,0.04) 1px, transparent 1px, transparent 3px)",
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { opacity: "1", filter: "brightness(1)" },
          "50%": { opacity: "0.7", filter: "brightness(1.4)" },
        },
        "spin-slow": {
          to: { transform: "rotate(360deg)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "47%": { opacity: "1" },
          "48%": { opacity: "0.4" },
          "49%": { opacity: "1" },
          "62%": { opacity: "1" },
          "63%": { opacity: "0.6" },
          "64%": { opacity: "1" },
        },
        "scan-down": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "spin-slow": "spin-slow 12s linear infinite",
        flicker: "flicker 4s linear infinite",
        "scan-down": "scan-down 3s linear infinite",
        float: "float 4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
