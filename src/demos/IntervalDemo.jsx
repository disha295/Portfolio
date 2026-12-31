import { useState } from "react";
import { Ink, Say, Slider } from "../components/study/Study";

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
    <section aria-labelledby="interval" className="py-24 lg:py-36">
      <Say id="interval" title={<>When a model reads them all, <Ink>how far can you trust its count?</Ink></>}>
        <p>Hand-check a sample, then report a range instead of one number. Move the sliders.</p>
      </Say>

      <div className="gutter mt-16">
        <p className="text-big text-stone" data-testid="result">
          <span className="block max-w-[17em]" aria-live="polite">
            Between <span className="tabular-nums text-ink">{pct(lo)}</span> and <span className="tabular-nums text-ink">{pct(hi)}</span> right. On 1.3M records that is {count((1 - hi) * RECORDS)} to{" "}
            {count((1 - lo) * RECORDS)} wrong ones.
          </span>
        </p>

        <div className="mt-12">
          <div className="relative h-24 border-b border-ink" role="img" aria-label={`95% interval from ${pct(lo)} to ${pct(hi)}`}>
            {[50, 60, 70, 80, 90, 100].map((t) => (
              <span key={t} className="absolute bottom-0 h-full w-px bg-line" style={{ left: `${x(t / 100)}%` }} />
            ))}
            <span className={`absolute inset-y-6 bg-accentText/30 ${tween}`} style={span([lo, hi])} />
            <span className={`absolute inset-y-0 w-0.5 bg-ink ${tween}`} style={{ left: `calc(${x(p)}% - 1px)` }} />
            {naive && <span className={`absolute inset-y-9 border-2 border-dashed border-ink ${tween}`} style={span(plain)} data-testid="naive" />}
          </div>
          <div className="relative mt-2 h-6 text-label text-stone" aria-hidden="true">
            {[50, 60, 70, 80, 90, 100].map((t) => (
              <span key={t} className={`absolute ${t === 100 ? "-translate-x-full" : t === 50 ? "" : "-translate-x-1/2"}`} style={{ left: `${x(t / 100)}%` }}>{t}%</span>
            ))}
          </div>
        </div>
        <p className="mt-3 text-label text-stone">Wilson 95% interval. Simulated numbers. My real pipeline uses the same math.</p>

        <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[22rem_minmax(0,1fr)]">
          <div>
            <Slider label="Records hand-checked" shown={n.toLocaleString("en-US")} min={0} max={SIZES.length - 1} value={step} onChange={(e) => setStep(+e.target.value)} aria-valuetext={n.toLocaleString("en-US")} />
            <Slider label="Labelled correctly in that check" shown={`${share}%`} min={70} max={99} value={share} onChange={(e) => setShare(+e.target.value)} />
            <p className="mt-2">
              <span data-testid="estimate">{pct(p)}</span> right in the hand check.
            </p>
            <button type="button" aria-pressed={naive} onClick={() => setNaive(!naive)} className="tl">
              {naive ? "Hide" : "Compare"} the naive interval
            </button>
            {naive && (
              <p className="text-stone">
                Dashed: {pct(plain[0])} to {pct(plain[1])}. The normal formula can run past 100% or shrink to nothing near the ends and on small samples; Wilson stays inside 0 to 100%.
              </p>
            )}
          </div>
          <div>
            <div className="flex min-h-[9rem] max-w-[36rem] flex-wrap content-start gap-1.5" role="img" aria-label={`${right} checked records right, ${n - right} wrong`}>
              {Array.from({ length: drawn }, (_, i) => (
                <span key={i} className={`h-2.5 w-2.5 rounded-full ${bad.has(i) ? "bg-accentText" : "border border-stone"}`} />
              ))}
            </div>
            <p className="mt-3 text-label text-stone">
              Hollow is right, filled is wrong. {n > DOTS ? `Showing ${DOTS} of ${n.toLocaleString("en-US")} dots, in proportion.` : `${n - right} wrong of ${n}.`}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntervalDemo;
