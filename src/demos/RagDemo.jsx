import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import corpus from "../data/corpus";
import { cosine, evidence, questions } from "../interaction/vectors";

const BAR = 0.56; // threshold I trust
const MIN = 0.2;
const MAX = 0.75;
const HARD = "How do you stop a chatbot making things up?";
const REWORDED = "How do you keep answers grounded in the source material?";
const byId = Object.fromEntries(corpus.map((c) => [c.id, c]));
const presets = questions.text.filter((q) => q !== REWORDED);
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Closer to the left edge = closer to the question.
const left = (s) => `${((MAX - Math.min(MAX, Math.max(MIN, s))) / (MAX - MIN)) * 100}%`;
const scoresFor = (q) => {
  const v = questions.vecs[questions.text.indexOf(q)];
  return evidence.ids.map((id, i) => ({ id, s: cosine(v, evidence.vecs[i]) })).sort((a, b) => b.s - a.s);
};
const spread = Object.fromEntries(evidence.ids.map((id, i) => [id, { x: ((i * 37) % 101) / 101, y: 8 + ((i * 53) % 84) }]));

const RagDemo = ({ className = "" }) => {
  const [q, setQ] = useState(null);
  const [typed, setTyped] = useState("");
  const [bar, setBar] = useState(BAR);
  const [stage, setStage] = useState(0); // 1 comparing, 2 answering
  const timers = useRef([]);
  const field = useRef(null);
  const out = useRef(null);

  const clear = () => timers.current.splice(0).forEach(clearTimeout);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => clear, []);

  // Answer the first question unprompted, once the demo is on screen
  const idle = useRef(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (idle.current) searchRef.current(questions.text[0]);
    }, { threshold: 0.4 });
    io.observe(field.current);
    return () => io.disconnect();
  }, []);

  const search = (next) => {
    idle.current = false;
    setQ(next);
    setTyped(next);
    if (still()) return setStage(2);
    setStage(1);
    later(() => setStage(2), 750);
  };
  const searchRef = useRef(search);

  const ask = (next) => {
    clear();
    setBar(BAR);
    search(next);
    // on stacked layouts the result sits below the buttons
    if (innerWidth < 1024) out.current.scrollIntoView({ behavior: still() ? "auto" : "smooth" });
  };
  const reword = () => {
    clear();
    if (still()) return search(REWORDED);
    setStage(0);
    for (let n = 0; n <= REWORDED.length; n++) later(() => setTyped(REWORDED.slice(0, n)), n * 18);
    later(() => search(REWORDED), REWORDED.length * 18 + 150);
  };

  const ranked = q ? scoresFor(q) : [];
  const score = Object.fromEntries(ranked.map((r) => [r.id, r.s]));
  const hits = ranked.filter((r) => r.s >= bar).slice(0, 3);
  const top = stage === 2 ? hits : [];
  const quoted = top.filter((r, i) => i === 0 || r.s >= top[0].s - 0.03 || top[0].s < BAR);
  const weak = quoted.some((r) => r.s < BAR);

  const drag = (e) => {
    if (e.type === "pointermove" && !e.buttons) return;
    const r = field.current.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setBar(Math.round((MAX - f * (MAX - MIN)) * 100) / 100);
  };

  return (
    <section aria-labelledby="rag-title" className={`bg-night px-5 py-16 text-onNight sm:px-8 lg:px-12 lg:py-24 ${className}`}>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)] lg:gap-14">
        <div>
          <h2 id="rag-title" className="font-slab text-[clamp(2.5rem,5vw,4.75rem)] font-extrabold leading-[0.95]">
            Ask my work a question.
          </h2>
          <p className="mt-4 max-w-sm text-[15px] text-onNight/80">
            Real embeddings (bge-small), compared live in your browser. Answers are quotes, not generated.
          </p>
          <ul className="mt-8">
            {presets.map((p) => {
              const on = q === p || (p === HARD && q === REWORDED);
              return (
                <li key={p}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => ask(p)}
                    className={`min-h-[44px] w-full border-l-2 py-2 pl-4 text-left text-[17px] leading-snug transition-all active:scale-[0.97] ${on ? "border-accent text-accent" : "border-onNight/25 hover:border-onNight hover:pl-6"}`}
                  >
                    {p}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div ref={out} className="min-w-0 scroll-mt-20">
          <p className="min-h-[4rem] font-slab text-2xl font-extrabold leading-tight sm:text-3xl" aria-live="polite">
            {typed || <span className="text-onNight/60">Pick a question. Watch what it finds.</span>}
          </p>

          <div className="mt-4 flex justify-between font-mono text-xs text-onNight/80">
            <span>closer to the question</span>
            <span>further away</span>
          </div>
          <div
            ref={field}
            data-snap="drag me"
            onPointerDown={drag}
            onPointerMove={drag}
            className="relative mx-3.5 mt-2 h-56 cursor-ew-resize touch-pan-y select-none sm:h-64"
            aria-hidden="true"
          >
            <div className="absolute inset-y-0 left-0 bg-accent/10 transition-[width] duration-150" style={{ width: left(bar) }} />
            <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-accent transition-[left] duration-150" style={{ left: left(bar) }} />
            {evidence.ids.map((id) => {
              const lock = top.findIndex((r) => r.id === id);
              const at = spread[id];
              return (
                <span
                  key={id}
                  className="absolute -translate-x-1/2 -translate-y-1/2 transition-[left,opacity] duration-700 ease-out motion-reduce:transition-none"
                  style={{ left: q ? left(score[id]) : `${at.x * 100}%`, top: `${at.y}%`, opacity: q ? (score[id] >= bar ? 1 : 0.4) : 0.45 }}
                >
                  <span className={`block rounded-full transition-all duration-200 ${lock > -1 ? "h-3 w-3 bg-accent" : "h-2 w-2 bg-onNight"}`} />
                  {lock > -1 && (
                    <span className="det text-accent" data-on="true" style={{ "--len": "7px", left: -7, top: -7, width: 26, height: 26 }}>
                      <span className="absolute left-full top-1/2 ml-1 -translate-y-1/2 font-mono text-xs">{lock + 1}</span>
                    </span>
                  )}
                </span>
              );
            })}
          </div>
          <label className="mt-2 block">
            <span className="flex justify-between text-[15px]">
              <span>Only answer above this similarity</span>
              <span className="font-mono text-accent">{bar.toFixed(2)}</span>
            </span>
            <input
              type="range"
              dir="rtl"
              min={MIN}
              max={MAX}
              step="0.01"
              value={bar}
              onChange={(e) => setBar(+e.target.value)}
              className="h-11 w-full accent-accent"
            />
          </label>

          <div className="mt-4 min-h-[15rem] border-t border-onNight/20 pt-6" aria-live="polite">
            {stage === 1 && <p className="font-mono text-sm text-onNight/80">Comparing with {evidence.ids.length} pieces of evidence…</p>}
            {stage === 2 && hits.length === 0 && (
              <>
                <p className="font-slab text-2xl font-extrabold sm:text-3xl">I don&rsquo;t have evidence for that, so I won&rsquo;t answer.</p>
                <p className="mt-3 font-mono text-sm text-onNight/80">
                  Best match scored {ranked[0].s.toFixed(2)}, below {bar.toFixed(2)}.
                </p>
                {q === HARD && (
                  <div className="mt-5">
                    <p className="max-w-prose">I have done this work. The question just uses different words than my evidence does.</p>
                    <button type="button" onClick={reword} className="btn-primary mt-3 active:scale-[0.97]">
                      Reword the question
                    </button>
                  </div>
                )}
              </>
            )}
            {stage === 2 && hits.length > 0 && (
              <>
                {weak && (
                  <p className="mb-4 max-w-prose border-l-4 border-design pl-4 text-design">
                    You lowered the bar, so it answers from weak evidence. This is how chatbots make things up.
                  </p>
                )}
                <ul className="space-y-5">
                  {quoted.map((r) => (
                    <li key={r.id}>
                      <blockquote className="max-w-prose text-lg leading-relaxed sm:text-xl">&ldquo;{byId[r.id].text}&rdquo;</blockquote>
                      <p className="mt-1 flex flex-wrap items-center gap-x-4 font-mono text-sm">
                        <span className={r.s < BAR ? "text-design" : "text-accent"}>{r.s.toFixed(2)}</span>
                        <Link to={byId[r.id].to} className="inline-flex min-h-[44px] items-center underline underline-offset-4">
                          {byId[r.id].project}
                        </Link>
                      </p>
                    </li>
                  ))}
                </ul>
                {top.length > quoted.length && (
                  <p className="mt-3 max-w-prose text-[15px] text-onNight/80">
                    Also retrieved:{" "}
                    {top.slice(quoted.length).map((r) => `${byId[r.id].text} (${r.s.toFixed(2)})`).join(" ")}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RagDemo;
