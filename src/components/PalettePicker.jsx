import { palettes } from "../data/palettes";

// Review only: lets Disha compare palettes on the real pages. Removed once one is chosen.
const PalettePicker = ({ value, onChange }) => (
  <div role="group" aria-label="Color palette" className="fixed inset-x-2 bottom-2 z-50 mx-auto grid max-w-3xl grid-cols-2 gap-1 rounded-2xl bg-white p-1.5 shadow-xl sm:grid-cols-4">
    {Object.entries(palettes).map(([key, p]) => (
      <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)} className="flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 text-left text-xs font-semibold text-black aria-pressed:bg-neutral-200">
        <span className="flex shrink-0 overflow-hidden rounded-full border border-black/20">
          {[p.night, p.accent, p.design].map((c) => <span key={c} className="h-5 w-2.5" style={{ background: c }} />)}
        </span>
        {p.name}
      </button>
    ))}
  </div>
);

export default PalettePicker;
