import { useEffect, useMemo, useState } from "react";
import * as snippets from "../../data/snippets";
import useInView from "../../interaction/useInView";
import CodePane from "./CodePane";
import WaterBars from "./WaterBars";
import { PRESETS, reverse, substring, water } from "./traces";

const numbers = (text, least, most) => {
  if (!text.trim()) return least ? null : [];
  const parts = text.split(",").map((v) => v.trim());
  return parts.length >= least && parts.length <= most && parts.every((v) => /^\d{1,2}$/.test(v)) ? parts.map(Number) : null;
};

const TABS = [
  { key: "water", name: "Container With Most Water", trace: water, parse: (t) => numbers(t, 2, 12), hint: "2 to 12 whole numbers under 100, with commas" },
  { key: "substring", name: "Longest Substring", trace: substring, parse: (t) => [...t].slice(0, 20).join(""), hint: "Type anything, up to 20 characters" },
  { key: "reverse", name: "Reverse Linked List", trace: reverse, parse: (t) => numbers(t, 0, 6), hint: "Up to 6 whole numbers under 100, with commas" },
];

const Letters = ({ text, step }) => {
  const chars = [...text];
  return (
    <div role="img" aria-label={`Window from ${step.left} to ${step.right} of "${text}"`}>
      {!chars.length && <p className="py-10">The string is empty.</p>}
      <div className="grid gap-y-3" style={{ gridTemplateColumns: "repeat(10, minmax(0, 1fr))" }} aria-hidden="true">
        {chars.map((c, i) => {
          const inside = i >= step.left && i <= step.right;
          return (
            <span key={i} className="text-center font-mono text-base">
              <span className={`block border-y-2 py-3 transition-colors ${inside ? "border-accentText bg-night font-semibold" : "border-transparent text-stone"}`}>{c === " " ? "␣" : c}</span>
              <span className="block text-label font-semibold text-accentText">{i === step.left && i === step.right ? "LR" : i === step.left ? "L" : i === step.right ? "R" : "\u00a0"}</span>
            </span>
          );
        })}
      </div>
      <p className="mt-4 min-h-[2rem]">
        Longest so far: <strong className="font-semibold text-accentText">{step.best[1] ? `"${chars.slice(...step.best).join("")}"` : "nothing yet"}</strong>
      </p>
    </div>
  );
};

const List = ({ values, step }) => (
  <div role="img" aria-label={`Linked list ${values.join(", ")}. ${step.flipped} links reversed.`} className="py-6">
    {!values.length && <p className="py-10">The list is empty, so prev is None.</p>}
    <div className="flex items-start" aria-hidden="true">
      {values.map((v, i) => (
        <div key={i} className="flex min-w-0 flex-1 items-start">
          {/* the link leaving node 0 backwards points at None */}
          <span className="w-1/3 shrink-0 text-center leading-[3rem] text-accentText sm:leading-[4rem]">
            {i < step.flipped ? "←" : ""}
          </span>
          <span className="w-1/3 shrink-0">
            <span className={`flex h-12 items-center justify-center border font-mono text-base transition-colors sm:h-16 ${i === step.curr ? "border-accentText bg-accentText font-semibold text-paper" : "border-ink"}`}>{v}</span>
            <span className="mt-2 block whitespace-nowrap text-center font-mono text-label">
              {["prev", "curr", "temp"].map((k) => step[k] === i && <span key={k} className="block">{k}</span>)}
            </span>
          </span>
          <span className="w-1/3 shrink-0 text-center leading-[3rem] sm:leading-[4rem]">{i >= step.flipped && i < values.length - 1 ? "→" : ""}</span>
        </div>
      ))}
    </div>
  </div>
);

const Player = ({ tab }) => {
  const [text, setText] = useState(PRESETS[tab.key][0][1]);
  const [value, setValue] = useState(() => tab.parse(text));
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.05 });
  const steps = useMemo(() => tab.trace(value), [tab, value]);
  const step = steps[Math.min(i, steps.length - 1)];
  const end = i >= steps.length - 1;

  useEffect(() => {
    if (!playing || !inView) return;
    if (end) return setPlaying(false);
    const id = setTimeout(() => setI(i + 1), 650);
    return () => clearTimeout(id);
  }, [playing, inView, i, end]);

  const edit = (next) => {
    setText(next);
    const parsed = tab.parse(next);
    if (parsed === null) return;
    setValue(parsed);
    setI(0);
    setPlaying(false);
  };
  const move = (to) => {
    setPlaying(false);
    setI(Math.max(0, Math.min(steps.length - 1, to)));
  };
  const button = "tl disabled:cursor-default disabled:no-underline disabled:opacity-40";

  return (
    <div ref={ref} className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      <CodePane files={[snippets[tab.key]]} active={[step.line]} className="order-2 self-start lg:order-1" />
      <div className="order-1 min-w-0 lg:order-2">
        {tab.key === "water" ? <WaterBars height={value} step={step} /> : tab.key === "substring" ? <Letters text={value} step={step} /> : <List values={value} step={step} />}

        <dl className="mt-4 flex min-h-[4.5rem] flex-wrap content-start gap-x-5 gap-y-1 font-mono text-label" data-testid="vars">
          {Object.entries(step.vars).map(([k, v]) => (
            <div key={k} className="flex gap-1.5">
              <dt>{k} =</dt>
              <dd className="font-semibold text-accentText">{v ?? "-"}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" className={button} onClick={() => { if (end) setI(0); setPlaying(!playing); }}>
            {playing ? "Pause" : "Play"}
          </button>
          <button type="button" className={button} disabled={i === 0} onClick={() => move(i - 1)}>Back</button>
          <button type="button" className={button} disabled={end} onClick={() => move(i + 1)}>Step</button>
          <label className="flex min-w-[12rem] flex-1 items-center gap-3">
            <span className="sr-only">Position in the run</span>
            <input type="range" min="0" max={steps.length - 1} value={Math.min(i, steps.length - 1)} onChange={(e) => move(+e.target.value)} className="h-11 w-full accent-accentText" />
            <span className="whitespace-nowrap font-mono text-label">{Math.min(i, steps.length - 1) + 1} / {steps.length}</span>
          </label>
        </div>

        <label className="mt-6 block">
          Your input
          <input value={text} onChange={(e) => edit(e.target.value)} spellCheck="false" autoComplete="off" autoCapitalize="off" aria-invalid={tab.parse(text) === null} className="mt-1 block min-h-[48px] w-full border-b border-ink bg-transparent font-mono text-base" />
        </label>
        <p className={`mt-2 text-label ${tab.parse(text) === null ? "font-semibold text-accentText" : "text-stone"}`} aria-live="polite">
          {tab.parse(text) === null ? `Not run yet. ${tab.hint}.` : tab.hint}
        </p>
        <p className="mt-6 text-stone">Test cases from my file</p>
        <div className="flex flex-wrap gap-x-5">
          {PRESETS[tab.key].map(([name, preset]) => (
            <button key={name} type="button" aria-pressed={text === preset} onClick={() => edit(preset)} className="min-h-[44px] min-w-[44px] text-left font-mono text-label text-stone underline-offset-[6px] active:opacity-55 aria-pressed:text-ink aria-pressed:underline">
              {name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const Algorithms = () => {
  const [open, setOpen] = useState(0);
  return (
    <>
      <div className="mb-10 flex flex-wrap gap-x-8" role="group" aria-label="Choose a problem">
        {TABS.map((t, i) => (
          <button key={t.key} type="button" aria-pressed={open === i} onClick={() => setOpen(i)} className="min-h-[44px] text-left text-stone underline-offset-[6px] active:opacity-55 aria-pressed:text-ink aria-pressed:underline">
            {t.name}
          </button>
        ))}
      </div>
      <Player key={TABS[open].key} tab={TABS[open]} />
    </>
  );
};

export default Algorithms;
