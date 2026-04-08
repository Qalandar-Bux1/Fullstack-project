/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Space Grotesk", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.07), 0 24px 60px rgba(12, 17, 29, 0.25)",
      },
      colors: {
        ink: "#0f172a",
      },
    },
  },
  plugins: [],
};
