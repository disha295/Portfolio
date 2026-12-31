// Four lights for one collection. bg/ink/accent match the 3D studio lighting in src/collection/studio.js.
// night/onNight = demo stage, a small step away from the page. accent fills marks and buttons.
export const palettes = {
  daylight: {
    name: "White",
    night: "#EEF3FB", onNight: "#14204A", accent: "#2C53C4", accent2: "#2C53C4", design: "#0A6A96", frame: "#6A7AA8", onAccent: "#FFFFFF",
    paper: "#FFFFFF", ink: "#14204A", stone: "#4A567A", line: "#D5DDED", accentText: "#2C53C4",
  },
  blue: {
    name: "Blue",
    night: "#D3E0F3", onNight: "#0F1C45", accent: "#2147B0", accent2: "#2147B0", design: "#0B567C", frame: "#5D6F9E", onAccent: "#FFFFFF",
    paper: "#E3ECF8", ink: "#0F1C45", stone: "#3B4A72", line: "#B9C9E4", accentText: "#2147B0",
  },
  forest: {
    name: "Forest",
    night: "#294A3F", onNight: "#F2F6F1", accent: "#B9DFC9", accent2: "#B9DFC9", design: "#A9D8E8", frame: "#8FB0A2", onAccent: "#1F3830",
    paper: "#1F3830", ink: "#F2F6F1", stone: "#C3D3CA", line: "#42655A", accentText: "#B9DFC9",
  },
  plum: {
    name: "Plum",
    night: "#4A3052", onNight: "#F8F1F8", accent: "#E4C4EE", accent2: "#E4C4EE", design: "#C2C8FF", frame: "#B79DBE", onAccent: "#3A2440",
    paper: "#3A2440", ink: "#F8F1F8", stone: "#D9C8DC", line: "#654A6E", accentText: "#E4C4EE",
  },
};

const STORE = "collection-light";

export const savedPalette = () => {
  try {
    const key = localStorage.getItem(STORE);
    if (Object.hasOwn(palettes, key)) return key;
  } catch {
    // Storage blocked: use the default
  }
  return "daylight";
};

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

export const applyPalette = (key) => {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palettes[key].paper);
  try {
    localStorage.setItem(STORE, key);
  } catch {
    // Storage blocked: the theme lasts for this visit only
  }
  for (const [token, hex] of Object.entries(palettes[key]))
    if (token !== "name") document.documentElement.style.setProperty(`--${token}`, channels(hex));
};
