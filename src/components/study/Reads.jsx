import { useState } from "react";
import { choice } from "./Study";

// Invented sample text. Each marked sentence carries one extracted item.
const items = [
  { id: "doors", name: "Doors", text: "Furnish and install twelve solid core wood doors with lever hardware on Level 2." },
  { id: "windows", name: "Windows", text: "Eight fixed aluminum windows shall be replaced along the east elevation." },
  { id: "cabinets", name: "Cabinets", text: "Provide six base cabinets with plastic laminate fronts in the break room." },
  { id: "switches", name: "Switches", text: "Electrical scope includes fourteen wall switches, mounted at accessible height." },
  { id: "outlets", name: "Outlets", text: "Install twenty-two duplex outlets as located on the power plan." },
];
const filler = [
  "The building will remain occupied during the work.",
  "Work hours are limited to weekdays.",
  "All finishes require an approved submittal before ordering.",
  "Debris must leave the site at the end of each shift.",
  "Substitutions need written approval.",
];

const Reads = () => {
  const [pinned, setPinned] = useState("windows");
  const [hover, setHover] = useState(null);
  const active = hover ?? pinned;
  const bind = (id) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && setHover(id),
    onPointerLeave: () => setHover(null),
    onFocus: () => setHover(id),
    onBlur: () => setHover(null),
    onClick: () => setPinned(id),
  });

  return (
    <div className="gutter mt-6 grid gap-8 lg:grid-cols-[14rem_minmax(0,62ch)] lg:gap-16">
      <div role="group" aria-label="Pick an item" className="flex flex-wrap items-start gap-x-7 lg:flex-col">
        {items.map((it) => (
          <button key={it.id} type="button" aria-pressed={pinned === it.id} {...bind(it.id)} className={choice(active === it.id)}>
            {it.name}
          </button>
        ))}
      </div>
      <div>
        <p className="leading-[2.1] text-stone">
          {items.map((it, i) => (
            <span key={it.id}>
              {filler[i]}{" "}
              <span className={`transition-colors duration-500 ${active === it.id ? "text-ink underline decoration-accentText decoration-2 underline-offset-[0.3em]" : ""}`}>{it.text}</span>{" "}
            </span>
          ))}
        </p>
        <p className="mt-6 text-label text-stone">Sample RFP. Hover or tap an item to find its sentence. Sample text I wrote, not live model output.</p>
      </div>
    </div>
  );
};

export default Reads;
