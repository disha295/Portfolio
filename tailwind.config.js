// Color values live in src/data/palettes.js and arrive as CSS variables.
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Instrument Sans Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
      // name: the h1 of a page. big: section headings. sub: item titles. base: text. label: demo controls, marks, code.
      fontSize: {
        name: ["clamp(2.75rem, 5.2vw, 4.5rem)", { lineHeight: "1.02", letterSpacing: "-0.025em", fontWeight: "600" }],
        big: ["clamp(1.875rem, 2.9vw, 2.5rem)", { lineHeight: "1.12", letterSpacing: "-0.018em", fontWeight: "600" }],
        sub: ["1.375rem", { lineHeight: "1.3", fontWeight: "600" }],
        base: ["1.125rem", { lineHeight: "1.6" }],
        label: ["0.9375rem", { lineHeight: "1.45" }],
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
