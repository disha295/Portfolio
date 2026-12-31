/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        slab: ['"Bitter Variable"', "Georgia", "serif"],
        sans: ['"Montserrat Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
      colors: {
        ink: "#1D1D1B",
        night: "#121211",
        paper: "#F6F5F2",
        stone: "#5C5A55",
        line: "#DCD9D2",
        amber: { DEFAULT: "#FBBD27", deep: "#F2903F", text: "#96500E" },
        teal: { DEFAULT: "#0E7A80", light: "#5CC8CC" },
        copper: "#825031",
      },
    },
  },
  plugins: [],
};
