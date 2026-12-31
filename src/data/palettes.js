// One quiet surface per theme. night/onNight = demo stage, a small step away from the page.
// accentText = the only accent on the page; accent/accent2/onAccent fill marks and the one main button.
export const palettes = {
  daylight: {
    name: "White",
    night: "#F1F3F5", onNight: "#101214", accent: "#C4124E", accent2: "#C4124E", design: "#0A6A96", frame: "#6C7378", onAccent: "#FFFFFF",
    paper: "#FFFFFF", ink: "#101214", stone: "#585D62", line: "#D6D9DC", accentText: "#C4124E",
  },
  cobalt: {
    name: "Cobalt",
    night: "#12299A", onNight: "#FFFFFF", accent: "#FFB4A8", accent2: "#FFB4A8", design: "#A5E4FF", frame: "#93A6F5", onAccent: "#0B1A52",
    paper: "#1531B0", ink: "#FFFFFF", stone: "#CBD5FF", line: "#4A62CC", accentText: "#FFB4A8",
  },
  forest: {
    name: "Forest",
    night: "#0F3A32", onNight: "#F1FAF5", accent: "#D3C0FF", accent2: "#D3C0FF", design: "#8FE8C2", frame: "#79A898", onAccent: "#0B2E27",
    paper: "#0B2E27", ink: "#F1FAF5", stone: "#B2CDC3", line: "#2F564C", accentText: "#D3C0FF",
  },
  plum: {
    name: "Plum",
    night: "#381832", onNight: "#FFF1F6", accent: "#FF9CC2", accent2: "#FF9CC2", design: "#C9B2FF", frame: "#B98AA8", onAccent: "#2A0F24",
    paper: "#2A0F24", ink: "#FFF1F6", stone: "#D9BACC", line: "#5A3450", accentText: "#FF9CC2",
  },
};

const STORE = "quiet-theme";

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
