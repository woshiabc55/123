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
        ink: {
          DEFAULT: "#0d0d12",
          deep: "#070709",
          soft: "#16161f",
          panel: "#1c1c28",
          edge: "#2a2a3a",
        },
        forge: {
          DEFAULT: "#ff7a18",
          glow: "#ffb347",
          deep: "#c8540d",
        },
        mithril: {
          DEFAULT: "#3ad6c2",
          glow: "#7cf2e4",
          deep: "#1e8a7c",
        },
        rust: {
          DEFAULT: "#8b5e3c",
          glow: "#c08a5e",
        },
        steel: {
          DEFAULT: "#6b7280",
          glow: "#9ca3af",
        },
        danger: "#ff3b5c",
        pixelgreen: "#7cff6b",
        pixelgold: "#ffd54a",
      },
      fontFamily: {
        pixel: ['"Press Start 2P"', "monospace"],
        term: ['"VT323"', "monospace"],
      },
      boxShadow: {
        pixel: "4px 4px 0 0 rgba(0,0,0,0.6)",
        "pixel-sm": "2px 2px 0 0 rgba(0,0,0,0.6)",
        "pixel-inset": "inset 2px 2px 0 0 rgba(255,255,255,0.08), inset -2px -2px 0 0 rgba(0,0,0,0.5)",
        forge: "0 0 0 2px #ff7a18, 4px 4px 0 0 rgba(0,0,0,0.6)",
        mithril: "0 0 0 2px #3ad6c2, 4px 4px 0 0 rgba(0,0,0,0.6)",
      },
      keyframes: {
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.85" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0.25" },
        },
        shake: {
          "0%, 100%": { transform: "translate(0,0)" },
          "25%": { transform: "translate(-2px, 1px)" },
          "50%": { transform: "translate(2px, -1px)" },
          "75%": { transform: "translate(-1px, -2px)" },
        },
        floatUp: {
          "0%": { transform: "translateY(0)", opacity: "1" },
          "100%": { transform: "translateY(-12px)", opacity: "0" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(255,122,24,0.6)" },
          "50%": { boxShadow: "0 0 0 8px rgba(255,122,24,0)" },
        },
        pressIn: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(2px)" },
        },
      },
      animation: {
        flicker: "flicker 3s linear infinite",
        blink: "blink 0.8s step-end infinite",
        shake: "shake 0.2s linear infinite",
        floatUp: "floatUp 0.6s ease-out forwards",
        scan: "scan 6s linear infinite",
        pulseGlow: "pulseGlow 1.6s ease-out infinite",
        pressIn: "pressIn 0.08s ease-out",
      },
    },
  },
  plugins: [],
};
