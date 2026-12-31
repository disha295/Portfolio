import { useEffect, useRef, useState } from "react";
import { palettes } from "../data/palettes";

// "Theme" opens the four names in a quiet row under the header
const ThemeSwitcher = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const keys = (e) => {
    if (e.key !== "Escape" || !open) return;
    // Only close the theme row, not whatever else listens for Escape
    e.stopPropagation();
    setOpen(false);
    button.current.focus();
  };
  const leave = (e) => e.relatedTarget && !root.current.contains(e.relatedTarget) && setOpen(false);

  return (
    <div ref={root} onKeyDown={keys} onBlur={leave}>
      <button ref={button} type="button" aria-expanded={open} aria-label={`Theme, now ${palettes[value].name}`} onClick={() => setOpen((o) => !o)} className="tl justify-end">
        Theme
      </button>
      {open && (
        <div role="group" aria-label="Color theme" className="gutter absolute inset-x-0 top-full z-50 mt-2 flex md:left-auto flex-wrap justify-end gap-x-6 bg-[var(--page)]">
          {Object.entries(palettes).map(([key, p]) => (
            <button key={key} type="button" aria-pressed={key === value} onClick={(e) => onChange(key, e.currentTarget)} className="tl no-underline hover:underline aria-pressed:font-semibold aria-pressed:underline">
              {p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
