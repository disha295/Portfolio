import { useEffect, useState } from "react";
import useReducedMotion from "./useReducedMotion";

const contract = [["Doors", 12], ["Windows", 8], ["Cabinets", 6], ["Switches", 14], ["Outlets", 22]];
const MAX = 28;
const stepBtn = "h-11 w-11 shrink-0 rounded-full border border-ink font-mono text-xl transition hover:bg-ink hover:text-paper active:scale-90 disabled:opacity-30";

// Types the text out again from wherever it first differs
const useTyped = (text) => {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState("");
  useEffect(() => {
    if (reduced || shown === text) return;
    let same = 0;
    while (same < shown.length && shown[same] === text[same]) same++;
    const t = setTimeout(() => setShown(text.slice(0, same < shown.length ? same : shown.length + 2)), 16);
    return () => clearTimeout(t);
  }, [text, shown, reduced]);
  return reduced ? text : shown;
};

const Dots = ({ n, kind, cols }) => (
  <div aria-hidden="true" className="grid items-center gap-[2px] sm:gap-1" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
    {Array.from({ length: cols }, (_, i) => (
      <span key={i} className={`aspect-square rounded-full border transition-all duration-200 sm:border-2 ${kind(i, n)}`} />
    ))}
  </div>
);

const off = "scale-0 border-transparent";

const TryIt = () => {
  const [scan, setScan] = useState([12, 7, 6, 16, 22]);
  const change = (i, d) => setScan((s) => s.map((v, j) => (j === i ? Math.min(MAX, Math.max(0, v + d)) : v)));
  const gaps = contract.flatMap(([name, n], i) => (scan[i] === n ? [] : [{ name: name.toLowerCase(), n, got: scan[i] }]));
  const summary = gaps.length
    ? `${gaps.length} of 5 items ${gaps.length === 1 ? "does" : "do"} not match the contract.`
    : "All 5 items match the contract.";
  const draft = gaps.length
    ? `RFI draft, room 214. ${gaps.map((g) => `The contract calls for ${g.n} ${g.name}; the scan counted ${g.got}.`).join(" ")} Please confirm which is correct.`
    : "No RFI needed.";
  const typed = useTyped(draft);
  const cols = Math.max(22, ...scan) + 1;

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] xl:gap-14">
      <div>
        <p className="font-mono text-sm text-stone">Sample data</p>
        <ul>
          {contract.map(([name, n], i) => (
            <li key={name} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 border-t border-line py-4 sm:grid-cols-[7rem_1fr_auto]">
              <h3 className="font-slab text-xl font-extrabold">{name}</h3>
              <div className="order-3 col-span-2 space-y-1.5 sm:order-none sm:col-span-1">
                <Dots cols={cols} n={n} kind={(k) => (k < n ? "border-ink bg-ink" : off)} />
                <Dots
                  cols={cols}
                  n={scan[i]}
                  kind={(k, s) => {
                    if (k < s) return k < n ? "border-accentText bg-accentText" : "border-accentText bg-transparent";
                    return k < n ? "border-dashed border-stone bg-transparent" : off;
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <button type="button" className={stepBtn} onClick={() => change(i, -1)} disabled={scan[i] === 0} aria-label={`One fewer scanned: ${name}`}>−</button>
                <span className="w-[4.5rem] whitespace-nowrap text-center font-mono text-sm" aria-label={`Contract ${n}, scanned ${scan[i]}`}>
                  {n} / <b className={`text-lg ${scan[i] === n ? "" : "text-accentText"}`}>{scan[i]}</b>
                </span>
                <button type="button" className={stepBtn} onClick={() => change(i, 1)} disabled={scan[i] === MAX} aria-label={`One more scanned: ${name}`}>+</button>
              </div>
            </li>
          ))}
        </ul>
        <p className="border-t border-line pt-3 text-[13px] text-stone">Top row: contract. Bottom row: scan. Dashed means missing. A ring means extra.</p>
      </div>
      <div className="xl:self-center">
        <p aria-live="polite" className="font-slab text-3xl font-extrabold leading-tight sm:text-4xl">{summary}</p>
        <p aria-hidden="true" className="mt-6 min-h-[9rem] border-l-4 border-accentText pl-4 font-mono text-[15px] leading-relaxed">{typed}</p>
        <p className="sr-only" aria-live="polite">{draft}</p>
      </div>
    </div>
  );
};

export default TryIt;
