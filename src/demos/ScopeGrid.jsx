import { useState } from "react";
import useInView from "../interaction/useInView";
import { evidence } from "../data/evidence";
import { Ink, Say } from "../components/study/Study";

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
    <section aria-labelledby="scope" className="overflow-hidden py-24 lg:py-36">
      <Say id="scope" title={<><Ink>709 scope items</Ink> lived on paper.</>}>
        <p>Field tracking for 8 construction units was slowing collection down. I owned it end to end: Next.js, Node.js, React Native, Docker, PostgreSQL.</p>
      </Say>

      <div ref={ref} className="gutter mt-14 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-12" data-testid="scope">
        {UNITS.map((size, u) => (
          <button key={u} type="button" aria-pressed={lifted === u} aria-label={`Unit ${u + 1}, ${size} scope items`} onClick={() => setLifted(lifted === u ? null : u)} className="group text-left active:opacity-55">
            <span aria-hidden="true" className="grid grid-cols-[repeat(10,minmax(0,1fr))] gap-[3px] lg:grid-cols-[repeat(15,minmax(0,1fr))]">
              {Array.from({ length: size }, (_, i) => {
                const id = u * 89 + i;
                return (
                  <span
                    key={i}
                    className={`aspect-[3/4] transition-[transform,background-color] duration-700 ease-out motion-reduce:!transform-none motion-reduce:transition-none ${lifted === u ? "bg-accentText" : "bg-ink/35 group-hover:bg-accentText"}`}
                    style={{
                      transform: ordered ? "none" : `translate(${noise(id, 1) * 90}px, ${noise(id, 2) * 110}px) rotate(${noise(id, 3) * 160}deg)`,
                      transitionDelay: ordered ? `${(i % 15) * 15 + u * 40}ms` : "0ms",
                    }}
                  />
                );
              })}
            </span>
            <span aria-hidden="true" className={`mt-3 block text-label ${lifted === u ? "font-semibold" : "text-stone"}`}>
              Unit {u + 1}, {size} items
            </span>
          </button>
        ))}
      </div>
      <p className="gutter mt-4 text-label text-stone">The split between units is illustrative. The totals are real: 8 units, 709 items.</p>

      <div className="mt-28">
        <Say title={<>I cut RFI turnaround from 3 to 4 days <Ink>to under an hour</Ink>.</>} />
        <div role="img" aria-label={`RFI turnaround: ${evidence.rfi.value}`} className="gutter mt-12">
          <p className="mb-2 text-label text-stone">Before: 3 to 4 days</p>
          <div className="flex h-10">
            <span className="w-3/4 bg-ink/35" />
            <span className="w-1/4 bg-ink/15" />
          </div>
          <p className="mb-2 mt-6 text-label text-stone">After: under 1 hour</p>
          <div className="h-10 border-b border-line">
            <span className="block h-full w-[calc(100%/96)] bg-accentText" />
          </div>
          <p className="mt-4 text-label text-stone">Drawn to scale: the full width is 4 days (96 hours) and the sliver is 1 hour.</p>
        </div>
      </div>
    </section>
  );
};

export default ScopeGrid;
