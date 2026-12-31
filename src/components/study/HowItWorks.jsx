import { useEffect, useRef, useState } from "react";
import PointCloudReveal from "../../demos/PointCloudReveal";
import { evidence } from "../../data/evidence";
import InspectRoom from "../../demos/InspectRoom";

// Invented sample text. Each marked sentence carries one extracted item.
const items = [
  { id: "doors", name: "Doors", n: 12, text: "Furnish and install twelve solid core wood doors with lever hardware on Level 2." },
  { id: "windows", name: "Windows", n: 8, text: "Eight fixed aluminum windows shall be replaced along the east elevation." },
  { id: "cabinets", name: "Cabinets", n: 6, text: "Provide six base cabinets with plastic laminate fronts in the break room." },
  { id: "switches", name: "Switches", n: 14, text: "Electrical scope includes fourteen wall switches, mounted at accessible height." },
  { id: "outlets", name: "Outlets", n: 22, text: "Install twenty-two duplex outlets as located on the power plan." },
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
    <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
      <div className="order-2 border border-line bg-paper p-5 sm:p-10 lg:order-1 lg:-rotate-1">
        <p className="font-mono text-sm text-stone">Sample RFP</p>
        <p className="mt-4 text-[17px] leading-[2.2]">
          {items.map((it, i) => (
            <span key={it.id}>
              <span className="text-stone">{filler[i]} </span>
              <span
                role="button"
                tabIndex={0}
                aria-pressed={pinned === it.id}
                {...bind(it.id)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  setPinned(it.id);
                }}
                className={`cursor-pointer box-decoration-clone px-1 py-1 underline decoration-2 underline-offset-[6px] transition-colors duration-200 ${active === it.id ? "bg-ink text-paper decoration-transparent" : "decoration-accentText"}`}
              >
                {it.text}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>
      <div className="order-1 lg:order-2 lg:self-center">
        <ul className="grid grid-cols-2 gap-x-5 lg:grid-cols-1">
          {items.map((it) => (
            <li key={it.id}>
              <button
                type="button"
                aria-pressed={pinned === it.id}
                {...bind(it.id)}
                className={`flex min-h-[48px] w-full items-baseline justify-between gap-3 border-b-2 text-left font-slab font-extrabold transition-all duration-200 active:scale-[0.97] ${active === it.id ? "border-ink text-ink lg:pl-4" : "border-line text-stone"}`}
              >
                <span className="text-xl lg:text-4xl">{it.name}</span>
                <span className="text-3xl lg:text-6xl">{it.n}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[13px] text-stone">Hover or tap an item to find its sentence. Sample text I wrote, not live model output.</p>
      </div>
    </div>
  );
};

const chapters = [
  {
    id: "reads",
    word: "reads",
    line: `I built a self-hosted RAG pipeline on Llama 3, FAISS and bge-small. Across ${evidence.rfps.value} RFPs it cut review time ${evidence.reviewTime.value}.`,
    body: <Reads />,
  },
  {
    id: "sees",
    word: "sees",
    line: "I built the SLAM pipeline that rebuilds the room as a point cloud while you walk. Drag the line across.",
    body: <PointCloudReveal className="mx-auto w-full max-w-[min(100%,110svh)]" />,
  },
  { id: "checks", word: "checks", line: "It finds the doors, windows, AC vents and other fixtures in a room and turns them into an inspection list. Look around to find the rest.", body: <InspectRoom /> },
];

// The three words stay pinned at the top and follow the chapter on screen
const HowItWorks = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.i))),
      { rootMargin: "-45% 0px -54% 0px" }
    );
    refs.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div>
      <nav aria-label="Chapters" className="sticky top-0 z-20 border-b border-line bg-paper px-5 sm:px-8 lg:px-12">
        <ul className="flex justify-between gap-2 sm:justify-start sm:gap-10">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <button
                type="button"
                aria-current={active === i ? "step" : undefined}
                onClick={() => refs.current[i].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
                className={`min-h-[56px] border-b-4 font-slab text-xl font-extrabold transition-colors duration-200 active:scale-[0.97] sm:text-4xl lg:text-5xl ${active === i ? "border-accentText text-ink" : "border-transparent text-stone hover:text-ink"}`}
              >
                It {c.word}.
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {chapters.map((c, i) => (
        <section key={c.id} data-i={i} ref={(el) => (refs.current[i] = el)} aria-label={`It ${c.word}`} className="scroll-mt-14 px-5 py-14 sm:px-8 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:px-12 lg:py-12">
          <p className="mb-6 max-w-[80ch] text-xl font-semibold leading-snug sm:text-2xl">{c.line}</p>
          {c.body}
        </section>
      ))}
    </div>
  );
};

export default HowItWorks;
