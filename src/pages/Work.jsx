import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

const filters = [["all", "All"], ["ai", "AI"], ["design", "Design"]];

const works = {
  "brilliant-builders": ["Brilliant Builders", "still-helmets", "Two orange Brilliant Builders hard hats, from the brand film", "Review time down about 85% across 25+ RFPs. I also designed and coded the website.", ["ai", "design"]],
  angstrom: ["Angstrom Design + Build", "site-ang-arc", "A row of building photos curving across the Angstrom website", "RFI turnaround from 3–4 days to under an hour. I designed the website in Framer.", ["ai", "design"]],
  "hr-chatbot": ["HR Chatbot", "chatbot", "The chatbot screen with a question box and a sidebar for links and PDFs", "Built to take load off 150+ monthly HR queries.", ["ai"]],
  hearttrend: ["HeartTrend", "heart-overview", "HeartTrend dashboard with a metric table and anomaly charts", "Flags unusual heart readings and writes a weekly nudge.", ["ai"]],
  "recommendation-system": ["Recommendation System", "reco-results", "Two recommended teas with ingredients and benefits", "A plain request returns the closest products, each with a one-line reason.", ["ai"]],
};

// Each filter is its own composition: [slug, placement on the 12-column grid, frame shape].
const wide = ["lg:col-span-12", "aspect-[4/3] sm:aspect-[21/9]"];
const layouts = {
  all: [
    ["brilliant-builders", ...wide],
    ["hr-chatbot", "w-[88%] lg:col-start-1 lg:col-span-6 lg:w-auto lg:mt-20", "aspect-[16/9]"],
    ["angstrom", "w-[78%] self-end lg:w-auto lg:col-start-8 lg:col-span-5 lg:-mt-56 lg:z-10", "aspect-[3/4]"],
    ["hearttrend", "w-[70%] lg:w-auto lg:col-start-2 lg:col-span-4 lg:-mt-24", "aspect-[5/4]"],
    ["recommendation-system", "w-[92%] self-end lg:w-auto lg:col-start-7 lg:col-span-6 lg:mt-10", "aspect-[16/9]"],
  ],
  ai: [
    ["hr-chatbot", "lg:col-start-1 lg:col-span-8", "aspect-[16/9]"],
    ["hearttrend", "w-[70%] self-end lg:w-auto lg:col-start-9 lg:col-span-4 lg:mt-40", "aspect-[3/4]"],
    ["recommendation-system", "w-[88%] lg:w-auto lg:col-start-2 lg:col-span-5 lg:-mt-20", "aspect-[5/4]"],
    ["brilliant-builders", ...wide],
    ["angstrom", "w-[80%] self-end lg:w-auto lg:col-start-4 lg:col-span-7", "aspect-[16/10]"],
  ],
  design: [
    ["angstrom", "lg:col-start-1 lg:col-span-5", "aspect-[3/4]"],
    ["brilliant-builders", "lg:col-start-5 lg:col-span-8 lg:mt-56", "aspect-[4/3]"],
  ],
};

const move = (e) => {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  e.currentTarget.style.setProperty("--y", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
};
const rest = (e) => e.currentTarget.removeAttribute("style");

const Work = () => {
  const [tag, setTag] = useState("all");
  const tiles = useRef({});
  const before = useRef(null);

  const choose = (next) => {
    before.current = Object.fromEntries(Object.entries(tiles.current).filter(([, el]) => el).map(([k, el]) => [k, el.getBoundingClientRect()]));
    setTag(next);
  };

  // FLIP: animate each tile from where it was to where it landed.
  useLayoutEffect(() => {
    const old = before.current;
    before.current = null;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const [slug, el] of Object.entries(tiles.current)) {
      if (!el) continue;
      const a = old[slug];
      const b = el.getBoundingClientRect();
      const from = a ? { transformOrigin: "top left", transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` } : { opacity: 0, scale: 0.9 };
      el.animate([from, { transformOrigin: "top left", transform: "none", opacity: 1, scale: 1 }], { duration: 300, easing: "cubic-bezier(0.2,0.8,0.2,1)" });
    }
  }, [tag]);

  return (
    <section className="px-5 pb-28 pt-12 sm:px-8 lg:px-12">
      <h1 className="max-w-6xl font-slab text-[clamp(2.75rem,8vw,8rem)] font-extrabold leading-[0.98] tracking-tight">From building sites to a box of tea.</h1>
      <div className="mt-8 flex items-center gap-2" role="group" aria-label="Filter projects">
        {filters.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tag === id} onClick={() => choose(id)} className="min-h-[44px] min-w-[56px] rounded-full px-5 font-semibold transition active:scale-[0.97] aria-pressed:bg-ink aria-pressed:text-paper">
            {label}
          </button>
        ))}
        <p aria-live="polite" className="ml-3 text-sm text-stone">{layouts[tag].length} of 5</p>
      </div>

      <ul className="mt-10 flex flex-col gap-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-6 lg:gap-y-16">
        {layouts[tag].map(([slug, place, shape]) => {
          const [name, image, alt, outcome] = works[slug];
          // The arc sits in the lower half of that screenshot: crop the text above it away.
          const crop = slug === "angstrom" ? "origin-[50%_75%] [scale:1.65]" : "";
          return (
            <li key={slug} ref={(el) => (tiles.current[slug] = el)} className={`relative ${place}`}>
              <Link to={`/work/${slug}`} data-snap="open project" className="group block active:scale-[0.99]" onPointerMove={move} onPointerLeave={rest}>
                <span className={`block overflow-hidden bg-night ${shape}`}>
                  <img
                    src={`/media/${image}.webp`}
                    alt={alt}
                    className={`${crop} h-full w-full object-cover transition-transform duration-200 ease-out motion-safe:[transform:translate(calc(var(--x,0)*-5%),calc(var(--y,0)*-5%))] motion-safe:group-hover:[transform:translate(calc(var(--x,0)*-5%),calc(var(--y,0)*-5%))_scale(1.08)]`}
                  />
                </span>
                <span className="mt-3 block max-w-md">
                  <span className="block font-slab text-2xl font-extrabold underline-offset-4 group-hover:underline sm:text-3xl">{name}</span>
                  <span className="mt-1 block text-[17px] leading-snug text-stone">{outcome}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Work;
