/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        heading: ["Plus Jakarta Sans", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        brand: {
          emerald: "#10B981",
          emeraldHover: "#059669",
          mint: "#34D399",
          softTint: "#ECFDF5",
          borderMint: "#A7F3D0",
          forest: "#065F46",
          ink: "#111827",
          charcoal: "#181C1B",
        },
      },
    },
  },
  plugins: [],
};
