import { useMemo, useState } from "react";
import { ecg } from "../../data/snippets";
import * as p from "./ecgPipeline";
import CodePane from "./CodePane";

const STEPS = [
  ["Raw signal", "A made-up recording: 30 seconds of heartbeats I generate in millivolts, with drift and mains hum added.", []],
  ["bandpass_filter", "A Butterworth band pass from 0.5 to 50 Hz takes out the slow drift and the hum.", ["def bandpass_filter", "return filtfilt"]],
  ["detect_r_peaks", "Every local maximum above the threshold counts as a heartbeat.", ["find_peaks(filtered_ecg"]],
  ["compute_rr_intervals", "Gaps between peaks in milliseconds. Gaps under 300 or over 2000 ms are thrown out.", ["np.diff(r_peaks)", "rr_intervals <= max_rr"]],
  ["calculate_rmssd", "Each bar is the change from one gap to the next. RMSSD is their root mean square.", ["rr_diff = np.diff", "np.sqrt(np.mean"]],
  ["detect_hrv_anomalies", "With fewer than five baseline recordings the function falls back to fixed limits.", ["rmssd_thresh, pnn50_thresh, sdnn_thresh = 150", "if row['rmssd']"]],
];
const SHOWN = 6; // seconds on screen
const [LO, HI] = [-0.6, 1.45]; // millivolts

const left = (i) => (i / (SHOWN * p.FS)) * 100;
const top = (v) => ((HI - v) / (HI - LO)) * 100;
const path = (data) => {
  let d = "";
  for (let i = 0; i <= SHOWN * p.FS; i += 2) d += `${d ? "L" : "M"}${(left(i) * 10).toFixed(1)} ${(top(data[i]) * 3).toFixed(1)}`;
  return d;
};
const show = (v, digits = 0) => (Number.isFinite(v) ? v.toFixed(digits) : "none");

const Pipeline = () => {
  const [step, setStep] = useState(0);
  const [threshold, setThreshold] = useState(0.5);
  const [irregular, setIrregular] = useState(false);

  const signal = useMemo(() => {
    const raw = p.makeEcg(irregular);
    return { raw, clean: p.bandpassFilter(raw) };
  }, [irregular]);

  const peaks = p.detectRPeaks(signal.clean, threshold);
  const all = p.computeRrIntervals(peaks);
  const rr = p.filterRrOutliers(all);
  const row = { rmssd: p.calculateRmssd(rr), pnn50: p.calculatePnn50(rr), sdnn: p.calculateSdnn(rr) };
  const alert = p.classifyAlert(row);
  const diffs = rr.slice(1).map((v, i) => v - rr[i]);
  const biggest = Math.max(100, ...diffs.map(Math.abs));
  const inWindow = peaks.filter((i) => i < SHOWN * p.FS);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
      <div className="min-w-0">
        <ol className="flex flex-wrap gap-x-1 gap-y-1">
          {STEPS.map(([name], i) => (
            <li key={name}>
              <button type="button" aria-current={step === i ? "step" : undefined} onClick={() => setStep(i)} className="min-h-[44px] border-b-4 border-line px-2 font-mono text-[13px] text-stone active:scale-[0.97] aria-[current]:border-accentText aria-[current]:font-bold aria-[current]:text-ink">
                {i + 1}. {name}
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-4 min-h-[3.5rem] max-w-prose text-[17px]">{STEPS[step][1]}</p>

        <div className="relative mt-4 h-64 sm:h-80" role="img" aria-label={`Simulated ECG, first ${SHOWN} seconds, ${inWindow.length} detected peaks`}>
          <svg viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-hidden" aria-hidden="true">
            {step < 2 && <path d={path(signal.raw)} fill="none" className={step ? "stroke-stone/45" : "stroke-ink"} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />}
            {step > 0 && <path d={path(signal.clean)} fill="none" className="stroke-ink" strokeWidth="1.75" vectorEffect="non-scaling-stroke" />}
            {step >= 2 && <line x1="0" x2="1000" y1={top(threshold) * 3} y2={top(threshold) * 3} className="stroke-accentText" strokeWidth="2" strokeDasharray="7 6" vectorEffect="non-scaling-stroke" />}
          </svg>
          {step >= 2 &&
            inWindow.map((i) => (
              <span key={i} className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-accentText bg-paper" style={{ left: `${left(i)}%`, top: `${top(signal.clean[i])}%` }} />
            ))}
          {step >= 3 &&
            inWindow.slice(1).map((i, n) => {
              const from = inWindow[n];
              const ms = ((i - from) * 1000) / p.FS;
              const out = ms < 300 || ms > 2000;
              if (left(i) - left(from) < 4) return null;
              return (
                <span key={i} className={`absolute top-0 border-x border-t-2 border-stone text-center font-mono text-[13px] ${out ? "text-accentText line-through" : ""}`} style={{ left: `${left(from)}%`, width: `${left(i) - left(from)}%` }}>
                  {Math.round(ms)}
                </span>
              );
            })}
        </div>
        <p className="text-right font-mono text-[13px] text-stone">first {SHOWN} of {p.SECONDS} seconds{step >= 3 ? ", gaps in ms" : ""}</p>

        {step === 4 && (
          <div className="mt-2 flex h-32 items-center gap-px border-b border-line" role="img" aria-label={`${diffs.length} changes between successive gaps, largest ${Math.round(Math.max(0, ...diffs.map(Math.abs)))} ms`}>
            {diffs.map((d, i) => (
              <span key={i} className="relative h-full min-w-0 flex-1">
                <span className={`absolute inset-x-0 ${Math.abs(d) > 50 ? "bg-accentText" : "bg-ink"}`} style={d > 0 ? { bottom: "50%", height: `${(d / biggest) * 50}%` } : { top: "50%", height: `${Math.max(1, (-d / biggest) * 50)}%` }} />
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-end gap-x-10 gap-y-4">
          <label className="min-w-[14rem] flex-1">
            <span className="flex justify-between gap-3 text-[15px]">
              <span>Peak threshold</span>
              <span className="font-mono">{threshold.toFixed(2)} mV</span>
            </span>
            <input type="range" min="0.1" max="1.2" step="0.05" value={threshold} onChange={(e) => setThreshold(+e.target.value)} className="h-11 w-full accent-accentText" />
          </label>
          <button type="button" aria-pressed={irregular} onClick={() => setIrregular(!irregular)} className="min-h-[48px] rounded-full border-2 border-ink px-5 text-[15px] font-semibold active:scale-[0.97] aria-pressed:bg-ink aria-pressed:text-paper">
            {irregular ? "Remove the early beat" : "Add an irregular beat"}
          </button>
        </div>

        <div className="mt-8" aria-live="polite">
          <p className={`font-slab text-[clamp(3rem,8vw,6rem)] font-extrabold leading-none ${alert === "HRV Alert" ? "text-accentText" : ""}`} data-testid="alert">
            {alert}
          </p>
          <p className="mt-3 max-w-prose text-lg" data-testid="hrv">
            {peaks.length} peaks, {rr.length} of {all.length} gaps kept. RMSSD {show(row.rmssd)} ms (limit {p.LIMITS.rmssd}), SDNN {show(row.sdnn)} ms (limit {p.LIMITS.sdnn}), pNN50 {show(row.pnn50)}% (limit {p.LIMITS.pnn50}).
          </p>
          {!Number.isFinite(row.rmssd) && <p className="mt-2 max-w-prose text-[15px] text-accentText">With too few beats there is no RMSSD, and the function still answers Stable.</p>}
          <p className="mt-2 max-w-prose text-[15px] text-stone">The heartbeats are made up. This is a code demo and says nothing about anyone's health.</p>
        </div>
      </div>
      <CodePane files={[ecg]} active={STEPS[step][2]} className="self-start lg:sticky lg:top-4" />
    </div>
  );
};

export default Pipeline;
