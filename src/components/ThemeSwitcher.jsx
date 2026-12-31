import { useEffect, useRef, useState } from "react";
import { palettes } from "../data/palettes";

const keys = Object.keys(palettes);

// "Light": the four stages, each with its lighting
const ThemeSwitcher = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    root.current.querySelector('[aria-checked="true"]')?.focus();
    const outside = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const onKey = (e) => {
    if (!open) return;
    if (e.key === "Escape") {
      // Only close this menu, not whatever else listens for Escape
      e.stopPropagation();
      setOpen(false);
      button.current.focus();
      return;
    }
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const next = keys[(keys.indexOf(value) + d + keys.length) % keys.length];
    onChange(next);
    root.current.querySelector(`[data-key="${next}"]`).focus();
  };
  const leave = (e) => e.relatedTarget && !root.current.contains(e.relatedTarget) && setOpen(false);

  return (
    <div ref={root} className="relative" onKeyDown={onKey} onBlur={leave}>
      <button ref={button} type="button" aria-expanded={open} aria-label={`Light, now ${palettes[value].name}`} onClick={() => setOpen((o) => !o)} className="navlink gap-2">
        <span aria-hidden="true" className="h-4 w-4 rounded-full shadow-[0_0_0_1px_rgb(var(--stone))]" style={{ background: "linear-gradient(135deg, rgb(var(--paper)) 45%, rgb(var(--accent)))" }} />
        Light
      </button>
      {open && (
        <div role="radiogroup" aria-label="Light" className="absolute right-0 top-[52px] z-50 grid min-w-[160px] rounded-[14px] bg-[var(--page)] p-2 shadow-[0_12px_40px_rgb(11_21_48/0.25),0_0_0_1px_rgb(var(--line))]">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              data-key={key}
              aria-checked={key === value}
              tabIndex={key === value ? 0 : -1}
              onClick={(e) => onChange(key, e.currentTarget)}
              className="flex min-h-[44px] items-center gap-3 rounded-[10px] px-3 text-left aria-checked:bg-night aria-checked:text-onNight"
            >
              <span aria-hidden="true" className="h-4 w-4 rounded-full shadow-[0_0_0_1px_rgb(var(--stone))]" style={{ background: palettes[key].paper }} />
              {palettes[key].name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
