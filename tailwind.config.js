// Color values live in src/data/palettes.js and arrive as CSS variables.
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
      colors: Object.fromEntries(
        ["night", "onNight", "accent", "accent2", "onAccent", "design", "paper", "ink", "stone", "line", "accentText"].map(
          (t) => [t, `rgb(var(--${t}) / <alpha-value>)`]
        )
      ),
    },
  },
  plugins: [],
};
