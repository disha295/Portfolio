import { useLayoutEffect, useRef, useState } from "react";
import { cosine, needs, products } from "../interaction/vectors";

// products.json and sales.json from the repo
const ITEMS = [
  ["Relaxation Tea", "A soothing herbal tea blend designed for relaxation and stress relief.", "relaxation, stress relief, calm", 3],
  ["Energy Boost Tea", "A revitalizing tea blend for enhanced energy and focus.", "energy, focus, productivity", 2],
  ["Herbal Infusion Tea", "A carefully crafted infusion of herbs to promote general wellness.", "wellness, immune support, relaxation", 1],
  ["Detox Smoothie", "A delicious blend of fruits and greens for natural detox.", "detox, digestive health, refresh", 4],
  ["Protein Power Shake", "A high-protein shake to fuel your workouts and recovery.", "protein boost, muscle recovery, energy", 5],
].map(([name, about, effects, sold]) => ({ name, about, effects, sold }));

const norm = (list) => {
  const lo = Math.min(...list);
  const hi = Math.max(...list);
  return list.map((v) => (v - lo) / (hi - lo || 1));
};

const RankDemo = () => {
  const [need, setNeed] = useState(needs.text.length - 1);
  const [mix, setMix] = useState(0);
  const rows = useRef(new Map());
  const tops = useRef(new Map());

  const sims = products.vecs.map((v) => cosine(needs.vecs[need], v));
  const a = norm(sims);
  const b = norm(ITEMS.map((i) => i.sold));
  const list = ITEMS.map((item, i) => ({ ...item, sim: sims[i], score: (1 - mix) * a[i] + mix * b[i] })).sort((x, y) => y.score - x.score || y.sim - x.sim);
  const closest = [...list].sort((x, y) => y.sim - x.sim);
  const order = list.map((r) => r.name).join();

  useLayoutEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    rows.current.forEach((el, key) => {
      const was = tops.current.get(key);
      const now = el.offsetTop;
      if (!calm && was !== undefined && was !== now)
        el.animate([{ transform: `translateY(${was - now}px)` }, { transform: "none" }], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });
      tops.current.set(key, now);
    });
  }, [order]);

  return (
    <div>
      <div className="flex flex-wrap gap-x-7 gap-y-1" role="group" aria-label="What the shopper asks for">
        {needs.text.map((t, i) => (
          <button
            key={t}
            type="button"
            aria-pressed={need === i}
            onClick={() => setNeed(i)}
            className={`min-h-[44px] border-b-2 text-lg transition-colors active:scale-[0.97] ${need === i ? "border-accent text-accent" : "border-transparent hover:border-onNight"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <label className="mt-8 block">
        <span className="flex justify-between gap-4 font-slab text-xl font-extrabold sm:text-3xl">
          <span>Closest meaning</span>
          <span className="text-right">Most sold</span>
        </span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={mix}
          onChange={(e) => setMix(+e.target.value)}
          aria-label="Ranking blend, from closest meaning to most sold"
          aria-valuetext={`${Math.round(mix * 100)}% sales`}
          className="h-12 w-full accent-accent"
        />
      </label>
      <p className="font-mono text-sm text-onNight/80">
        ranked by {Math.round((1 - mix) * 100)}% meaning, {Math.round(mix * 100)}% sales
      </p>

      <ol className="relative mt-8">
        {list.map((r, i) => (
          <li
            key={r.name}
            ref={(el) => (el ? rows.current.set(r.name, el) : rows.current.delete(r.name))}
            className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-t border-onNight/20 py-4 sm:grid-cols-[5rem_minmax(0,1fr)_15rem] sm:gap-x-6"
          >
            <span className={`font-slab font-extrabold leading-none ${i ? "text-3xl text-onNight/60 sm:text-5xl" : "text-5xl text-accent sm:text-7xl"}`}>{i + 1}</span>
            <div>
              <h3 className={`font-slab font-extrabold ${i ? "text-xl" : "text-2xl sm:text-4xl"}`}>{r.name}</h3>
              <p className="text-[15px] text-onNight/80">
                {r.about} <span className="text-onNight/60">{r.effects}.</span>
              </p>
            </div>
            <div className="col-start-2 mt-2 font-mono text-sm sm:col-start-3 sm:mt-1">
              <div className="h-1.5 bg-onNight/15">
                <div className="h-full bg-accent transition-[width] duration-300" style={{ width: `${8 + r.score * 92}%` }} />
              </div>
              <p className="mt-2">
                similarity {r.sim.toFixed(3)} · sold {r.sold}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-4 max-w-prose text-lg" role="status">
        {list[0].name === closest[0].name
          ? `${list[0].name} is both the closest match and on top.`
          : `Closest match is ${closest[0].name}, but ${list[0].name} is on top.`}
        {closest[0].sim - closest[1].sim < 0.02 &&
          ` Only ${(closest[0].sim - closest[1].sim).toFixed(3)} separates the two closest, which is why a recommender needs an evaluation set.`}
      </p>
      <p className="mt-2 max-w-prose text-[15px] text-onNight/70">
        Five products and unit sales from the project&rsquo;s sample data. Similarity here is bge-small in your browser; the project used all-MiniLM-L6-v2.
      </p>
    </div>
  );
};

export default RankDemo;
