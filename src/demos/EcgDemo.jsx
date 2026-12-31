import { useEffect, useMemo, useRef, useState } from "react";
import useInView from "../interaction/useInView";

const FS = 200; // samples per second
const KEEP = FS * 20; // seconds analysed
const SHOW = FS * 6; // seconds on screen

const rand = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// Synthetic ECG: each beat is five Gaussians (P, Q, R, S, T), seconds from the R peak.
const WAVES = [[0.12, -0.2, 0.025], [-0.12, -0.035, 0.01], [1, 0, 0.011], [-0.22, 0.035, 0.01], [0.3, 0.27, 0.05]];

const makeSource = (bpm, noise) => {
  const r = rand(11);
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
  const beats = [0.4];
  let n = 0;
  let spike = 0;
  return {
    beats,
    next() {
      const t = n / FS;
      while (beats[beats.length - 1] < t + 1) beats.push(beats[beats.length - 1] + 60 / bpm + gauss() * 0.025);
      let y = 0;
      for (const at of beats.slice(-6))
        for (const [a, off, w] of WAVES) y += a * Math.exp(-(((t - at - off) / w) ** 2) / 2);
      if (r() < noise * 0.004) spike = (r() - 0.5) * 6 * noise;
      spike *= 0.82;
      y += noise * (gauss() * 0.32 + Math.sin(t * 2.1) * 0.25) + spike;
      n++;
      return y;
    },
    get t() {
      return n / FS;
    },
  };
};

// R-peak detector: derivative, square, 120 ms moving average, adaptive threshold, 250 ms refractory period.
const detect = (x, k) => {
  const smooth = x.map((_, i) => (x[i] + (x[i - 1] ?? x[i]) + (x[i - 2] ?? x[i]) + (x[i + 1] ?? x[i]) + (x[i + 2] ?? x[i])) / 5);
  const sq = smooth.map((v, i) => (v - (smooth[i - 2] ?? v)) ** 2);
  const w = Math.round(0.12 * FS);
  let sum = 0;
  const env = sq.map((v, i) => (sum += v - (sq[i - w] ?? 0)) / w);
  const maxes = [];
  for (let i = 0; i < env.length; i += FS * 2) maxes.push(Math.max(...env.slice(i, i + FS * 2)));
  const peaks = [];
  for (let i = 0; i < env.length; i++) {
    // adaptive: the typical beat energy of the surrounding 10 seconds
    const c = Math.floor(i / (FS * 2));
    const near = maxes.slice(Math.max(0, c - 2), c + 3).sort((a, b) => a - b);
    const limit = k * near[Math.floor(near.length / 2)];
    if (env[i] < limit) continue;
    let end = i;
    while (end < env.length - 1 && env[end] >= limit) end++;
    let best = Math.max(0, i - w);
    for (let j = best; j <= end; j++) if (smooth[j] > smooth[best]) best = j;
    if (!peaks.length || best - peaks[peaks.length - 1] > 0.25 * FS) peaks.push(best);
    i = end;
  }
  return peaks;
};

const stats = (times) => {
  const rr = times.slice(1).map((t, i) => (t - times[i]) * 1000);
  if (rr.length < 2) return { bpm: 0, hrv: 0 };
  const mean = rr.reduce((a, b) => a + b, 0) / rr.length;
  const diff = rr.slice(1).map((v, i) => (v - rr[i]) ** 2);
  return { bpm: 60000 / mean, hrv: Math.sqrt(diff.reduce((a, b) => a + b, 0) / diff.length) };
};

const Slider = ({ label, shown, ...props }) => (
  <label className="block">
    <span className="flex justify-between gap-3 text-[15px]">
      <span>{label}</span>
      <span className="font-mono text-accent">{shown}</span>
    </span>
    <input type="range" className="h-11 w-full accent-accent" {...props} />
  </label>
);

const EcgDemo = () => {
  const [bpm, setBpm] = useState(68);
  const [noise, setNoise] = useState(0.1);
  const [k, setK] = useState(0.35);
  const [res, setRes] = useState(null);
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [ref, inView] = useInView({ threshold: 0.05 });
  const canvas = useRef(null);
  const sim = useRef(null);
  const kRef = useRef(k);
  useEffect(() => {
    kRef.current = k;
  }, [k]);

  useEffect(() => {
    const source = makeSource(bpm, noise);
    sim.current = { source, buf: Array.from({ length: KEEP }, () => source.next()) };
  }, [bpm, noise]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let owed = 0;
    let since = 1000;
    let found = { peaks: [], hits: [], missed: [] };
    const run = () => {
      const { source, buf } = sim.current;
      const peaks = detect(buf, kRef.current);
      const t0 = source.t - KEEP / FS;
      const times = peaks.map((i) => t0 + i / FS);
      const truth = source.beats.filter((t) => t > t0 + 0.4 && t < source.t - 0.4);
      const inner = times.filter((t) => t > t0 + 0.3 && t < source.t - 0.3);
      const missed = truth.filter((t) => !times.some((d) => Math.abs(d - t) < 0.08));
      const falsy = inner.filter((d) => !source.beats.some((t) => Math.abs(d - t) < 0.08));
      found = { peaks, hits: times.map((d) => !falsy.includes(d)), missed: missed.map((t) => Math.round((t - t0) * FS)) };
      setRes({ ...stats(times), real: stats(truth), found: inner.length, total: truth.length, missed: missed.length, falsy: falsy.length });
    };
    const draw = () => {
      const c = canvas.current;
      const { clientWidth: w, clientHeight: h } = c;
      const dpr = devicePixelRatio || 1;
      if (c.width !== Math.round(w * dpr)) c.width = Math.round(w * dpr);
      if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr);
      const g = c.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const css = getComputedStyle(document.documentElement);
      const col = (name, a = 1) => `rgb(${css.getPropertyValue(name)} / ${a})`;
      const { buf } = sim.current;
      const from = KEEP - SHOW;
      const x = (i) => ((i - from) / SHOW) * w;
      const y = (v) => h * 0.7 - v * h * 0.45;
      g.strokeStyle = col("--onNight", 0.1);
      g.lineWidth = 1;
      for (let gx = 0; gx <= w; gx += w / 30) g.strokeRect(gx, 0, 0, h);
      for (let gy = 0; gy <= h; gy += w / 30) g.strokeRect(0, gy, w, 0);
      g.strokeStyle = col("--onNight");
      g.lineWidth = 1.6;
      g.lineJoin = "round";
      g.beginPath();
      for (let i = from; i < KEEP; i++) g.lineTo(x(i), y(buf[i]));
      g.stroke();
      g.font = "12px 'JetBrains Mono Variable', monospace";
      g.textAlign = "center";
      found.peaks.forEach((i, n) => {
        if (i < from) return;
        const ok = found.hits[n];
        g.strokeStyle = g.fillStyle = col(ok ? "--accent" : "--design");
        g.lineWidth = 2;
        const [l, r, t, b] = [x(i) - 10, x(i) + 10, y(buf[i]) - 10, y(buf[i]) + 18];
        for (const [cx, cy, dx, dy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) {
          g.beginPath();
          g.moveTo(cx + dx * 6, cy);
          g.lineTo(cx, cy);
          g.lineTo(cx, cy + dy * 6);
          g.stroke();
        }
        if (!ok) g.fillText("false", x(i), t - 5);
      });
      g.fillStyle = col("--design");
      for (const i of found.missed) if (i >= from) g.fillText("missed", x(i), h - 8);
    };
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const moving = !paused && inView;
      if (moving) {
        owed += dt * FS;
        const { source, buf } = sim.current;
        for (; owed >= 1; owed--) {
          buf.push(source.next());
          buf.shift();
        }
      }
      since += dt * 1000;
      if (inView && (since > 120 || moving)) {
        since = 0;
        run();
      }
      if (inView) draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, inView]);

  return (
    <div ref={ref}>
      <canvas
        ref={canvas}
        className="block h-64 w-full sm:h-80 lg:h-96"
        role="img"
        aria-label="Synthetic ECG trace with brackets on each detected heartbeat"
      />
      <div className="px-5 sm:px-8 lg:px-12">
        <p className="mt-2 flex flex-wrap items-center justify-between gap-3 text-[15px] text-onNight/80">
          <span>Synthetic signal. The detector reading it is real and runs in your browser.</span>
          <button type="button" className="btn-ghost active:scale-[0.97]" onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        </p>
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <Slider label="Heart rate" shown={`${bpm} bpm`} min="45" max="150" value={bpm} onChange={(e) => setBpm(+e.target.value)} />
            <Slider label="Noise" shown={`${Math.round(noise * 100)}%`} min="0" max="1" step="0.05" value={noise} onChange={(e) => setNoise(+e.target.value)} />
            <Slider label="Detection threshold" shown={k.toFixed(2)} min="0.05" max="1.2" step="0.05" value={k} onChange={(e) => setK(+e.target.value)} />
          </div>
          {res && (
            <div>
              <p className="flex flex-wrap items-end gap-x-4">
                <span className="font-slab text-[clamp(5rem,14vw,11rem)] font-extrabold leading-[0.85] tabular-nums text-accent" data-testid="bpm">
                  {Math.round(res.bpm)}
                </span>
                <span className="pb-2 text-lg">
                  beats per minute measured
                  <br />
                  <span className="text-onNight/80">{Math.round(res.real.bpm)} actual</span>
                </span>
              </p>
              <p className="mt-4 max-w-prose text-lg" data-testid="counts">
                HRV (RMSSD) measures {Math.round(res.hrv)} ms against {Math.round(res.real.hrv)} ms actual. Over 20 seconds the detector
                missed <strong className={res.missed ? "text-design" : ""}>{res.missed}</strong> of {res.total} beats and invented{" "}
                <strong className={res.falsy ? "text-design" : ""}>{res.falsy}</strong>. Add noise and watch both.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// A simulated year of daily resting heart rate, scored against the 30 days before each day.
const year = () => {
  const r = rand(5);
  const days = Array.from({ length: 365 }, (_, d) => {
    let v = 58 + 2.5 * Math.sin(d / 55) + (r() + r() + r() - 1.5) * 2.6;
    if (d >= 96 && d < 101) v += [4, 9, 11, 7, 3][d - 96];
    if (d === 188) v += 8;
    if (d >= 262 && d < 265) v += 6;
    if (d === 322) v -= 7;
    return v;
  });
  const z = days.map((v, d) => {
    const past = days.slice(Math.max(0, d - 30), d);
    if (past.length < 14) return 0;
    const m = past.reduce((a, b) => a + b, 0) / past.length;
    const sd = Math.sqrt(past.reduce((a, b) => a + (b - m) ** 2, 0) / past.length);
    return (v - m) / sd;
  });
  return { days, z };
};

export const AnomalyStrip = () => {
  const { days, z } = useMemo(year, []);
  const [t, setT] = useState(2.5);
  const lo = Math.min(...days) - 1;
  const hi = Math.max(...days) + 1;
  const y = (v) => 100 - ((v - lo) / (hi - lo)) * 100;
  const flagged = days.map((v, d) => ({ v, d, z: z[d] })).filter((p) => Math.abs(p.z) >= t);

  return (
    <div>
      <p className="max-w-3xl font-slab text-3xl font-extrabold leading-tight sm:text-5xl" aria-live="polite">
        At {t.toFixed(1)} standard deviations, <span className="text-accentText" data-testid="flagged">{flagged.length}</span> days of the year stand out.
      </p>
      <svg viewBox="0 0 364 100" preserveAspectRatio="none" className="mt-8 h-56 w-full overflow-visible sm:h-72" role="img" aria-label="Simulated daily resting heart rate for one year with unusual days marked">
        {flagged.map((p) => (
          <line key={p.d} x1={p.d} x2={p.d} y1="0" y2="100" className="stroke-accentText/25" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        ))}
        <polyline points={days.map((v, d) => `${d},${y(v)}`).join(" ")} fill="none" className="stroke-ink" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        {flagged.map((p) => (
          <path key={p.d} d={`M${p.d} ${y(p.v)}h.001`} className="stroke-accentText" strokeWidth="10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      <label className="mt-6 block max-w-xl">
        <span className="flex justify-between text-[15px]">
          <span>Flag a day when its z-score passes</span>
          <span className="font-mono text-accentText">{t.toFixed(1)}</span>
        </span>
        <input type="range" min="1" max="4" step="0.1" value={t} onChange={(e) => setT(+e.target.value)} className="h-11 w-full accent-accentText" />
      </label>
      <p className="mt-2 max-w-prose text-[15px] text-stone">
        Simulated year of resting heart rate, with a few bad weeks planted in it. Each day is compared with the 30 days before it.
      </p>
    </div>
  );
};

export default EcgDemo;
