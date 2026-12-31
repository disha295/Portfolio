import { useEffect, useRef, useState } from "react";
import { palettes } from "../data/palettes";

const Swatch = ({ p }) => (
  <span aria-hidden="true" className="flex h-6 w-6 shrink-0 overflow-hidden rounded-full border border-current">
    {[p.night, p.accent, p.design].map((c) => <span key={c} className="flex-1" style={{ background: c }} />)}
  </span>
);

const ThemeSwitcher = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e) => !root.current.contains(e.target) && setOpen(false);
    const escape = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <button ref={button} type="button" aria-expanded={open} aria-label={`Change color theme, now ${palettes[value].name}`} onClick={() => setOpen((o) => !o)} className="flex h-11 w-11 items-center justify-center">
        <Swatch p={palettes[value]} />
      </button>
      {open && (
        <div role="group" aria-label="Color theme" className="absolute right-0 top-12 z-50 w-60 rounded-2xl bg-paper p-1.5 text-ink shadow-xl ring-1 ring-ink/15">
          {Object.entries(palettes).map(([key, p]) => (
            <button key={key} type="button" aria-pressed={key === value} onClick={(e) => onChange(key, e.currentTarget)} className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold hover:bg-line/50 aria-pressed:bg-line">
              <Swatch p={p} />
              {p.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
