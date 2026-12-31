import { useState } from "react";
import useInView from "../interaction/useInView";
import { evidence } from "../data/evidence";

// Illustrative even split of 709 items over 8 units
const UNITS = Array.from({ length: 8 }, (_, i) => (i < 5 ? 89 : 88));
const noise = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v) - 0.5;
};

const ScopeGrid = () => {
  const [ref, ordered] = useInView({ once: true, threshold: 0.2 });
  const [lifted, setLifted] = useState(null);

  return (
    <section aria-labelledby="scope" className="overflow-hidden border-t border-line px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
      <h2 id="scope" className="font-sans text-[clamp(2.5rem,7vw,7rem)] font-extralight leading-[1.05]">709 scope items lived on paper.</h2>
      <p className="mt-6 max-w-[65ch] text-[17px] leading-relaxed text-stone">
        Field tracking for 8 construction units was slowing collection down. I owned it end to end: Next.js, Node.js, React Native, Docker, PostgreSQL.
      </p>

      <div ref={ref} className="mt-14 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-x-10" data-testid="scope">
        {UNITS.map((size, u) => (
          <button
            key={u}
            type="button"
            aria-pressed={lifted === u}
            aria-label={`Unit ${u + 1}, ${size} scope items`}
            onClick={() => setLifted(lifted === u ? null : u)}
            className={`group border-t border-ink pt-3 text-left transition duration-200 hover:-translate-y-2 active:scale-[0.97] motion-reduce:transition-none ${lifted === u ? "-translate-y-2 bg-accentText/10" : ""}`}
          >
            <span aria-hidden="true" className="grid grid-cols-[repeat(10,minmax(0,1fr))] gap-[3px] lg:grid-cols-[repeat(15,minmax(0,1fr))]">
              {Array.from({ length: size }, (_, i) => {
                const id = u * 89 + i;
                return (
                  <span
                    key={i}
                    className={`aspect-[3/4] border transition-[transform,background-color] duration-700 ease-out motion-reduce:!transform-none motion-reduce:transition-none ${lifted === u ? "border-accentText bg-accentText" : "border-ink/45 group-hover:border-accentText group-hover:bg-accentText"}`}
                    style={{
                      transform: ordered ? "none" : `translate(${noise(id, 1) * 90}px, ${noise(id, 2) * 110}px) rotate(${noise(id, 3) * 160}deg)`,
                      transitionDelay: ordered ? `${(i % 15) * 15 + u * 40}ms` : "0ms",
                    }}
                  />
                );
              })}
            </span>
            <span aria-hidden="true" className="mt-3 flex justify-between gap-2 text-[15px]">
              <span>Unit {u + 1}</span>
              <span className="font-mono text-stone">{size}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-stone">The split between units is illustrative. The totals are real: 8 units, 709 items.</p>

      <div className="mt-24">
        <p className="max-w-4xl font-sans text-3xl font-light leading-tight sm:text-5xl">I cut RFI turnaround from 3–4 days to under an hour.</p>
        <div role="img" aria-label={`RFI turnaround: ${evidence.rfi.value}`} className="mt-10">
          <p className="mb-2 text-[15px] text-stone">Before: 3 to 4 days</p>
          <div className="flex h-14">
            <span className="w-3/4 bg-ink/70" />
            <span className="w-1/4 border border-ink/70 bg-ink/20" />
          </div>
          <p className="mb-2 mt-6 text-[15px] text-stone">After: under 1 hour</p>
          <div className="h-14 border-b border-line">
            <span className="block h-full w-[calc(100%/96)] bg-accentText" />
          </div>
        </div>
        <p className="mt-4 text-[13px] text-stone">Drawn to scale: the full width is 4 days (96 hours) and the sliver is 1 hour.</p>
      </div>
    </section>
  );
};

export default ScopeGrid;
