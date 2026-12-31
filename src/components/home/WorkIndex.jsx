import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import previews from "./Previews";
import useInView from "../../interaction/useInView";
import useReducedMotion from "../study/useReducedMotion";

const rows = [
  ["brilliant-builders", "Brilliant Builders", "Cut RFP review time about 85% with a self-hosted RAG pipeline.", "AI, Design"],
  ["angstrom", "Angstrom", "Took RFI turnaround from 3–4 days to under an hour, and designed the website.", "AI, Design"],
  ["hr-chatbot", "HR Chatbot", "Answers HR questions from university web pages and PDFs.", "AI"],
  ["hearttrend", "HeartTrend", "Turns long-term Apple Health data into patterns and weekly nudges.", "AI"],
  ["recommendation-system", "Recommender", "Ask for what you need in plain words and get matching products.", "AI"],
];

const WorkIndex = () => {
  const [open, setOpen] = useState(rows[0][0]);
  const [paused, setPaused] = useState(false);
  const [section, inView] = useInView({ threshold: 0 });
  const still = useReducedMotion();
  const items = useRef({});
  const hover = useRef({});
  const frame = useRef(0);

  // Open a row and keep its top edge where it is, so the list never slides out from under the pointer.
  const show = (slug) => {
    clearTimeout(hover.current.timer);
    hover.current.slug = slug;
    const row = items.current[slug];
    const top = row.getBoundingClientRect().top;
    setOpen(slug);
    cancelAnimationFrame(frame.current);
    const end = performance.now() + 550;
    const root = document.documentElement;
    root.style.overflowAnchor = "none";
    const hold = () => {
      const drift = row.getBoundingClientRect().top - top;
      if (Math.abs(drift) >= 1) window.scrollBy(0, drift);
      if (performance.now() < end) frame.current = requestAnimationFrame(hold);
      else root.style.overflowAnchor = "";
    };
    frame.current = requestAnimationFrame(hold);
  };

  const intend = (slug) => {
    if (hover.current.slug === slug) return;
    clearTimeout(hover.current.timer);
    hover.current.slug = slug;
    hover.current.timer = setTimeout(() => show(slug), 110);
  };

  // Touch: open the row nearest the middle of the screen once scrolling settles.
  useEffect(() => {
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let timer;
    const pick = () => {
      const mid = innerHeight / 2;
      const gap = (slug) => {
        const r = items.current[slug].getBoundingClientRect();
        return Math.max(r.top - mid, mid - r.bottom, 0);
      };
      const [best] = rows.map(([slug]) => slug).sort((a, b) => gap(a) - gap(b));
      if (gap(best) < innerHeight / 4 && best !== hover.current.slug) show(best);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(pick, 160);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    const h = hover.current;
    return () => {
      clearTimeout(h.timer);
      cancelAnimationFrame(frame.current);
      document.documentElement.style.overflowAnchor = "";
    };
  }, []);

  return (
    <section ref={section} aria-labelledby="work-h" className="px-5 py-24 sm:px-8 lg:px-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 id="work-h" className="max-w-xl font-slab text-3xl font-extrabold sm:text-4xl">Five projects. Each one runs.</h2>
        {!still && (
          <button type="button" aria-pressed={paused} onClick={() => setPaused((p) => !p)} className="min-h-[44px] text-sm font-semibold underline underline-offset-4 active:scale-[0.97]">
            {paused ? "Play previews" : "Pause previews"}
          </button>
        )}
      </div>
      <ul onPointerLeave={() => { clearTimeout(hover.current.timer); hover.current.slug = open; }}>
        {rows.map(([slug, name, line, tags]) => {
          const Preview = previews[slug];
          const on = open === slug;
          return (
            <li key={slug} ref={(el) => (items.current[slug] = el)} className="border-t-2 border-ink">
              <Link
                to={`/work/${slug}`}
                data-snap="open project"
                onPointerMove={(e) => e.pointerType === "mouse" && intend(slug)}
                onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(slug)}
                className="block py-5 active:opacity-80"
              >
                <span className={`block whitespace-nowrap font-slab text-[clamp(2.25rem,8vw,8rem)] font-extrabold leading-none tracking-tight transition-colors ${on ? "text-accentText" : ""}`}>{name}</span>
                <span className="mt-2 flex flex-wrap items-baseline justify-between gap-x-6">
                  <span className="max-w-prose text-[17px]">{line}</span>
                  <span className="text-sm text-stone">{tags}</span>
                </span>
                <span className="grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none" style={{ gridTemplateRows: on ? "1fr" : "0fr" }} aria-hidden="true">
                  <span className="block min-h-0 overflow-hidden">
                    <span className="block pt-5">
                      <Preview open={on} live={on && inView && !paused && !still} still={still} />
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default WorkIndex;
