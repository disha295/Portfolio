// Color values live in src/data/palettes.js and arrive as CSS variables.
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Hanken Grotesk Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
      // Two sizes carry the whole site: big and base. label is only for controls and marks inside demos, and code.
      fontSize: {
        big: ["clamp(2.625rem, min(5.6vw, 8.5vh), 7rem)", { lineHeight: "1.08", letterSpacing: "-0.028em", fontWeight: "300" }],
        base: ["1.1875rem", { lineHeight: "1.5" }],
        label: ["0.875rem", { lineHeight: "1.45" }],
      },
      transitionTimingFunction: { quiet: "cubic-bezier(.2,.7,.1,1)" },
      colors: Object.fromEntries(
        ["night", "onNight", "accent", "accent2", "onAccent", "design", "paper", "ink", "stone", "line", "accentText"].map(
          (t) => [t, `rgb(var(--${t}) / <alpha-value>)`]
        )
      ),
    },
  },
  plugins: [],
};
