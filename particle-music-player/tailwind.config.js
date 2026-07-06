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
        void: "#05060A",
        abyss: "#0A0C14",
        neon: {
          cyan: "#00F0FF",
          magenta: "#FF2E93",
          amber: "#FFB627",
          violet: "#7C3AED",
        },
        glass: "rgba(255,255,255,0.06)",
      },
      fontFamily: {
        display: ['"Syncopate"', "sans-serif"],
        sans: ['"Space Grotesk"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(0,240,255,0.35), 0 0 48px rgba(255,46,147,0.18)",
        "glow-magenta": "0 0 24px rgba(255,46,147,0.45)",
        panel: "0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 12s linear infinite",
        "scan": "scan 6s linear infinite",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
      },
    },
  },
  plugins: [],
};
