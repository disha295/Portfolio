// night/onNight = scan room, paper/ink = reading pages.
// accent drives AI work, design drives design work, frame = walls and floor.
export const palettes = {
  plum: {
    name: "Plum and petal",
    night: "#2A0F24", onNight: "#FFF1F6", accent: "#FF9CC2", accent2: "#FFC2A8", design: "#C9B2FF", frame: "#B98AA8", onAccent: "#2A0F24",
    paper: "#F7F1F6", ink: "#2A0F24", stone: "#6B5265", line: "#E3D5E0", accentText: "#A3195B",
  },
  cobalt: {
    name: "Cobalt and coral",
    night: "#1531B0", onNight: "#FFFFFF", accent: "#FFA294", accent2: "#FFCBB8", design: "#A5E4FF", frame: "#93A6F5", onAccent: "#0B1A52",
    paper: "#F2F5FC", ink: "#0B1A52", stone: "#4C5886", line: "#D3DBF2", accentText: "#B83222",
  },
  forest: {
    name: "Forest and lilac",
    night: "#0B2E27", onNight: "#F1FAF5", accent: "#C8B0FF", accent2: "#F0BDE8", design: "#8FE8C2", frame: "#79A898", onAccent: "#0B2E27",
    paper: "#F1F6F2", ink: "#0B2E27", stone: "#4B665E", line: "#D2E0D8", accentText: "#5B3BB5",
  },
  daylight: {
    name: "Daylight and raspberry",
    night: "#E4E8F1", onNight: "#1A1E40", accent: "#C4124E", accent2: "#DE3D34", design: "#0A6A96", frame: "#6C7392", onAccent: "#FFFFFF",
    paper: "#FFFFFF", ink: "#1A1E40", stone: "#555B7A", line: "#D7DCE9", accentText: "#C4124E",
  },
};

const STORE = "theme";

export const savedPalette = () => {
  try {
    const key = localStorage.getItem(STORE);
    if (Object.hasOwn(palettes, key)) return key;
  } catch {
    // Storage blocked: use the default
  }
  return "cobalt";
};

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

export const applyPalette = (key) => {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palettes[key].night);
  try {
    localStorage.setItem(STORE, key);
  } catch {
    // Storage blocked: the theme lasts for this visit only
  }
  for (const [token, hex] of Object.entries(palettes[key]))
    if (token !== "name") document.documentElement.style.setProperty(`--${token}`, channels(hex));
};
