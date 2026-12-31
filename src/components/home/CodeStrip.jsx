import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useInView from "../../interaction/useInView";
import useReducedMotion from "../study/useReducedMotion";
import WaterBars from "../../demos/code/WaterBars";
import { water } from "../../demos/code/traces";

const HEIGHT = [1, 8, 6, 2, 5, 4, 8, 3, 7];
// Lines from my Container With Most Water solution.
const LINES = [
  ["current_area = width", "current_area = width * current_height"],
  ["max_area = max(", "max_area = max(max_area, current_area)"],
  ["left += 1", "left += 1"],
  ["right -= 1", "right -= 1"],
];

const CodeStrip = () => {
  const steps = useMemo(() => water(HEIGHT).filter((s) => LINES.some(([key]) => key === s.line)), []);
  const still = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.3 });
  const [i, setI] = useState(0);
  const step = steps[still ? steps.length - 1 : i];

  useEffect(() => {
    if (!inView || paused || still) return;
    const id = setTimeout(() => setI((n) => (n + 1) % steps.length), i === steps.length - 1 ? 2200 : 700);
    return () => clearTimeout(id);
  }, [i, inView, paused, still, steps.length]);

  return (
    <section ref={ref} aria-labelledby="code-h" className="border-t-2 border-ink px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
        <div className="min-w-0">
          <h2 id="code-h" className="font-slab text-[clamp(2.5rem,6vw,5.5rem)] font-extrabold leading-none">My code, running.</h2>
          <p className="mt-5 max-w-[45ch] text-lg">A drone flight, a heartbeat pipeline and my own algorithm solutions, with the live line highlighted.</p>
          <div className="mt-8 font-mono text-[13px] leading-8 sm:text-[15px]">
            {LINES.map(([key, text]) => (
              <p key={key} className={`px-2 ${step.line === key ? "bg-ink text-paper" : ""}`}>{text}</p>
            ))}
          </div>
          <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/code" data-snap="see the code" className="btn-primary active:scale-[0.97]">See my code run</Link>
            {!still && (
              <button type="button" aria-pressed={paused} onClick={() => setPaused(!paused)} className="min-h-[44px] text-[15px] font-semibold underline underline-offset-4 active:scale-[0.97]">
                {paused ? "Play" : "Pause"}
              </button>
            )}
          </p>
        </div>
        <div className="min-w-0 bg-night p-5 text-onNight sm:p-8">
          <p className="mb-4 font-slab text-3xl font-extrabold sm:text-5xl">
            Most water so far: <span className="tabular-nums text-accent">{step.vars.max_area}</span>
          </p>
          <WaterBars height={HEIGHT} step={step} className="h-64 sm:h-96" />
        </div>
      </div>
    </section>
  );
};

export default CodeStrip;
