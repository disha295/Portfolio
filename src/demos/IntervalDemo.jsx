import { useState } from "react";
import { evidence } from "../data/evidence";

const Z = 1.96;
const RECORDS = 1_300_000;
const SIZES = [30, 40, 50, 75, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000];
const DOTS = 500;
const MIN = 50; // left end of the scale, in percent

// Wilson score interval for k successes in n trials
const wilson = (k, n, z = Z) => {
  const p = k / n;
  const d = 1 + (z * z) / n;
  const mid = (p + (z * z) / (2 * n)) / d;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, mid - half), Math.min(1, mid + half)];
};
const normal = (k, n, z = Z) => {
  const p = k / n;
  const half = z * Math.sqrt((p * (1 - p)) / n);
  return [p - half, p + half];
};

const pct = (v) => `${(v * 100).toFixed(1)}%`;
const count = (v) => (Math.round(v / 1000) * 1000).toLocaleString("en-US");
const x = (v) => Math.min(100, Math.max(0, ((v * 100 - MIN) / (100 - MIN)) * 100));
const span = ([lo, hi]) => ({ left: `${x(lo)}%`, width: `${x(hi) - x(lo)}%` });
const tween = "transition-[left,width] duration-200 ease-out motion-reduce:transition-none";

const Range = ({ label, value, shown, min, max, onChange }) => (
  <label className="block">
    <span className="flex items-baseline justify-between gap-4 text-[15px]">
      {label}
      <output className="font-mono text-2xl">{shown}</output>
    </span>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-valuetext={shown}
      className="h-11 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accentText [&::-moz-range-track]:h-px [&::-moz-range-track]:bg-ink [&::-webkit-slider-runnable-track]:h-px [&::-webkit-slider-runnable-track]:bg-ink [&::-webkit-slider-thumb]:-mt-3 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-accentText active:[&::-webkit-slider-thumb]:scale-90"
    />
  </label>
);

const IntervalDemo = () => {
  const [step, setStep] = useState(4);
  const [share, setShare] = useState(90);
  const [naive, setNaive] = useState(false);

  const n = SIZES[step];
  const right = Math.round((n * share) / 100);
  const p = right / n;
  const [lo, hi] = wilson(right, n);
  const plain = normal(right, n);

  const drawn = Math.min(n, DOTS);
  const wrong = Math.round(((n - right) / n) * drawn);
  // Fixed pseudo-random order, so wrong dots are scattered without stripes
  const noise = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const bad = new Set(
    Array.from({ length: drawn }, (_, i) => i)
      .sort((a, b) => noise(a + 1) - noise(b + 1))
      .slice(0, wrong)
  );

  return (
    <section aria-labelledby="interval" className="border-t border-line px-5 py-20 sm:px-8 lg:px-12 lg:py-32">
      <h2 id="interval" className="max-w-5xl font-sans text-4xl font-extralight leading-[1.1] sm:text-6xl lg:text-7xl">
        When a model reads {evidence.corpus.value.replace("M", " million")} records, how far can you trust its count?
      </h2>
      <p className="mt-6 max-w-[65ch] text-[17px] leading-relaxed text-stone">
        Hand-check a sample, then report a range instead of one number. Move the sliders.
      </p>

      <div className="mt-14 grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.618fr]">
        <div className="space-y-8">
          <Range label="Records hand-checked" min={0} max={SIZES.length - 1} value={step} onChange={setStep} shown={n.toLocaleString("en-US")} />
          <Range label="Labelled correctly in that check" min={70} max={99} value={share} onChange={setShare} shown={`${share}%`} />
          <div>
            <div className="flex min-h-[9rem] flex-wrap content-start gap-[3px]" role="img" aria-label={`${right} checked records right, ${n - right} wrong`}>
              {Array.from({ length: drawn }, (_, i) => (
                <span key={i} className={`h-2 w-2 rounded-full ${bad.has(i) ? "bg-accentText" : "border border-stone/50"}`} />
              ))}
            </div>
            <p className="mt-3 text-[15px] text-stone">
              Hollow is right, filled is wrong. {n > DOTS ? `Showing ${DOTS} of ${n.toLocaleString("en-US")} dots, in proportion.` : `${n - right} wrong of ${n}.`}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-10">
          <p className="font-sans text-[clamp(3rem,8vw,7.5rem)] font-extralight leading-none tabular-nums" data-testid="estimate">
            {pct(p)}
            <span className="mt-2 block text-[15px] font-normal text-stone">right in the hand check</span>
          </p>

          <div>
            <div className="relative h-24 border-b border-ink sm:h-32" role="img" aria-label={`95% interval from ${pct(lo)} to ${pct(hi)}`}>
              {[50, 60, 70, 80, 90, 100].map((t) => (
                <span key={t} className="absolute bottom-0 h-full w-px bg-line" style={{ left: `${x(t / 100)}%` }} />
              ))}
              <span className={`absolute inset-y-3 bg-accentText/25 border-x-2 border-accentText ${tween}`} style={span([lo, hi])} />
              <span className={`absolute inset-y-0 w-0.5 bg-ink ${tween}`} style={{ left: `calc(${x(p)}% - 1px)` }} />
              {naive && <span className={`absolute inset-y-7 border-2 border-dashed border-ink ${tween}`} style={span(plain)} data-testid="naive" />}
            </div>
            <div className="relative mt-2 h-5 font-mono text-xs text-stone" aria-hidden="true">
              {[50, 60, 70, 80, 90, 100].map((t) => (
                <span key={t} className={`absolute ${t === 100 ? "-translate-x-full" : t === 50 ? "" : "-translate-x-1/2"}`} style={{ left: `${x(t / 100)}%` }}>{t}%</span>
              ))}
            </div>
          </div>

          <div aria-live="polite">
            <p className="max-w-[36ch] text-2xl font-light leading-snug sm:text-3xl" data-testid="result">
              Between {pct(lo)} and {pct(hi)} right. On 1.3M records that is {count((1 - hi) * RECORDS)} to {count((1 - lo) * RECORDS)} wrong ones.
            </p>
            <p className="mt-3 text-[15px] text-stone">Wilson 95% interval. Simulated numbers. My real pipeline uses the same math.</p>
          </div>

          <div>
            <button
              type="button"
              aria-pressed={naive}
              onClick={() => setNaive(!naive)}
              className="min-h-[44px] border border-ink px-4 text-[15px] transition active:scale-[0.97] aria-pressed:bg-ink aria-pressed:text-paper"
            >
              {naive ? "Hide" : "Compare"} the naive interval
            </button>
            {naive && (
              <p className="mt-3 max-w-[65ch] text-[15px] text-stone">
                Dashed: {pct(plain[0])} to {pct(plain[1])}. The normal formula can run past 100% or shrink to nothing near the ends and on small samples; Wilson stays inside 0 to 100%.
              </p>
            )}
          </div>
        </div>
      </div>

      <p className="mt-16 max-w-[65ch] border-t border-line pt-6 text-[17px] leading-relaxed lg:ml-[38.2%]">
        The records sit in DuckDB, and a self-hosted Qwen2.5-32B on DGX Spark extracts structured fields with evidence quotes. I designed the gold-label evaluation that corrects the counts for classifier error. Cohen&apos;s kappa shows whether annotators agree beyond chance.
      </p>
    </section>
  );
};

export default IntervalDemo;
