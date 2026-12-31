// JavaScript ports of the functions in my ecg.py, plus a made-up recording to run them on.
import { rand, WAVES } from "./ecgSynth";

export const FS = 512;
export const SECONDS = 30;
export const EARLY = 3; // which beat arrives early

export const makeEcg = (irregular) => {
  const r = rand(23);
  const beats = [];
  for (let t = 0.45; t < SECONDS + 1; t += 60 / 68 + (r() - 0.5) * 0.04) beats.push(t);
  if (irregular) beats[EARLY] -= 0.4;
  return Float64Array.from({ length: SECONDS * FS }, (_, n) => {
    const t = n / FS;
    let v = 0.22 * Math.sin(2 * Math.PI * 0.12 * t + 1) + 0.05 * Math.sin(2 * Math.PI * 60 * t) + (r() - 0.5) * 0.06;
    for (const at of beats)
      if (Math.abs(t - at) < 0.6) for (const [a, off, w] of WAVES) v += a * Math.exp(-(((t - at - off) / w) ** 2) / 2);
    return v;
  });
};

// scipy.signal.butter(order, [low, high], btype='band'): analog poles, band transform, bilinear.
const c = (re, im = 0) => ({ re, im });
const add = (x, y) => c(x.re + y.re, x.im + y.im);
const sub = (x, y) => c(x.re - y.re, x.im - y.im);
const mul = (x, y) => c(x.re * y.re - x.im * y.im, x.re * y.im + x.im * y.re);
const div = (x, y) => {
  const d = y.re * y.re + y.im * y.im;
  return c((x.re * y.re + x.im * y.im) / d, (x.im * y.re - x.re * y.im) / d);
};
const root = (x) => {
  const m = Math.hypot(x.re, x.im);
  return c(Math.sqrt((m + x.re) / 2), Math.sign(x.im || 1) * Math.sqrt((m - x.re) / 2));
};
const poly = (roots) =>
  roots.reduce((p, z) => [...p, c(0)].map((v, i) => (i ? sub(v, mul(z, p[i - 1])) : v)), [c(1)]).map((v) => v.re);

export const butterBandpass = (order, low, high) => {
  const warp = (w) => 4 * Math.tan((Math.PI * w) / 2); // fs = 2
  const bw = warp(high) - warp(low);
  const w0sq = warp(low) * warp(high);
  const poles = [];
  for (let m = -order + 1; m < order; m += 2) {
    const p = c(-Math.cos((Math.PI * m) / (2 * order)), -Math.sin((Math.PI * m) / (2 * order)));
    const half = mul(p, c(bw / 2));
    const s = root(sub(mul(half, half), c(w0sq)));
    poles.push(add(half, s), sub(half, s));
  }
  const fs2 = c(4);
  const gain = div(c(bw ** order * 4 ** order), poles.reduce((acc, p) => mul(acc, sub(fs2, p)), c(1))).re;
  const zeros = [...Array(order).fill(c(1)), ...Array(order).fill(c(-1))];
  return [poly(zeros).map((v) => v * gain), poly(poles.map((p) => div(add(fs2, p), sub(fs2, p))))];
};

const lfilter = (b, a, x, state) => {
  const z = [...state, 0];
  return x.map((v) => {
    const y = b[0] * v + z[0];
    for (let i = 1; i < a.length; i++) z[i - 1] = z[i] + b[i] * v - a[i] * y;
    return y;
  });
};

// Steady state for a unit step, as scipy.signal.lfilter_zi does.
const lfilterZi = (b, a) => {
  const n = a.length - 1;
  const rhs = Array.from({ length: n }, (_, i) => b[i + 1] - a[i + 1] * b[0]);
  const sum = (v) => v.reduce((s, x) => s + x, 0);
  const zi = [sum(rhs) / sum(a)];
  let asum = 1;
  let csum = 0;
  for (let k = 1; k < n; k++) {
    asum += a[k];
    csum += b[k] - a[k] * b[0];
    zi[k] = asum * zi[0] - csum;
  }
  return zi;
};

// scipy.signal.filtfilt with its default odd padding.
export const filtfilt = (b, a, data) => {
  const pad = 3 * Math.max(a.length, b.length);
  const x = Array.from(data);
  const n = x.length;
  const ext = [
    ...Array.from({ length: pad }, (_, i) => 2 * x[0] - x[pad - i]),
    ...x,
    ...Array.from({ length: pad }, (_, i) => 2 * x[n - 1] - x[n - 2 - i]),
  ];
  const zi = lfilterZi(b, a);
  const run = (s) => lfilter(b, a, s, zi.map((z) => z * s[0]));
  return run(run(ext).reverse()).reverse().slice(pad, pad + n);
};

export const bandpassFilter = (data, lowcut = 0.5, highcut = 50, fs = FS, order = 5) => {
  const nyquist = 0.5 * fs;
  const [b, a] = butterBandpass(order, lowcut / nyquist, highcut / nyquist);
  return filtfilt(b, a, data);
};

// scipy.signal.find_peaks(x, height=threshold): local maxima, flat tops take their middle.
export const detectRPeaks = (x, threshold = 0.5) => {
  const peaks = [];
  for (let i = 1; i < x.length - 1; i++) {
    if (x[i - 1] >= x[i]) continue;
    let j = i + 1;
    while (j < x.length - 1 && x[j] === x[i]) j++;
    if (x[j] < x[i] && x[i] >= threshold) peaks.push(Math.floor((i + j - 1) / 2));
  }
  return peaks;
};

const diff = (v) => v.slice(1).map((x, i) => x - v[i]);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;

export const computeRrIntervals = (peaks, fs = FS) => (peaks.length > 1 ? diff(peaks).map((d) => d * (1000 / fs)) : []);
export const filterRrOutliers = (rr, minRr = 300, maxRr = 2000) => rr.filter((v) => v >= minRr && v <= maxRr);
export const calculateSdnn = (rr) => (rr.length > 1 ? Math.sqrt(mean(rr.map((v) => (v - mean(rr)) ** 2))) : NaN);
export const calculateRmssd = (rr) => (rr.length > 1 ? Math.sqrt(mean(diff(rr).map((d) => d * d))) : NaN);
export const calculatePnn50 = (rr) => (rr.length > 1 ? (diff(rr).filter((d) => Math.abs(d) > 50).length / (rr.length - 1)) * 100 : NaN);

// One recording is fewer than five baselines, so the function takes its fixed fallbacks.
export const LIMITS = { rmssd: 150, pnn50: 70, sdnn: 100 };
export const classifyAlert = (row) =>
  row.rmssd > LIMITS.rmssd || row.pnn50 > LIMITS.pnn50 || row.sdnn > LIMITS.sdnn ? "HRV Alert" : "Stable";
