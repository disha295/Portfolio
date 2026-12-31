import { useEffect, useState } from "react";
import detections from "../../data/detections.json";

const found = detections["disha-1"].found;
const pct = (v) => `${Math.min(Math.max(v, 0), 1) * 100}%`;

const Opening = () => {
  const [locked, setLocked] = useState(0);
  useEffect(() => {
    const ids = found.map((_, i) => setTimeout(() => setLocked(i + 1), 500 + i * 700));
    return () => ids.forEach(clearTimeout);
  }, []);
  return (
    <header className="relative px-5 pb-10 pt-10 sm:px-8 lg:grid lg:grid-cols-12 lg:px-12">
      <figure className="relative ml-auto w-[88%] max-w-md lg:col-start-7 lg:col-span-5 lg:row-start-1 lg:w-full lg:max-w-[34rem]">
        <div className="relative">
          <img src="/media/disha-1.webp" alt="Disha holding a fluffy white dog" width="900" height="1601" className="h-auto w-full" />
          {found.map(({ label, score, box: [x1, y1, x2, y2] }, i) => (
            <div key={label} tabIndex={0} className="det" data-on={locked > i} data-flip={label === "person"} style={{ left: pct(x1), top: pct(y1), width: `calc(${pct(x2)} - ${pct(x1)})`, height: `calc(${pct(y2)} - ${pct(y1)})` }}>
              <span className={`det-label text-onNight ${label === "person" ? "!bottom-auto !top-2 !right-2" : ""}`}>{label} {score.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <figcaption className="mt-36 max-w-xs lg:mt-3 text-[17px] leading-snug">
          The model is only {Math.round(found[1].score * 100)}% sure about the dog. I am 100% sure.
          <span className="mt-1 block text-sm text-stone">Boxes are real yolos-tiny output, computed in advance.</span>
        </figcaption>
      </figure>
      <div className="pointer-events-none relative z-10 -mt-[18.5rem] lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:mt-0 lg:self-center">
        <h1 className="font-slab text-[clamp(3.25rem,9vw,9rem)] font-extrabold leading-[0.95] tracking-tight [text-shadow:0_0_24px_rgb(var(--paper)),0_0_6px_rgb(var(--paper))]">
          AI engineer who designs.
        </h1>
        <p className="mt-5 inline-block bg-paper py-1 pr-3 text-lg font-semibold">Disha Shetiya, Chicago. This is my model card.</p>
      </div>
    </header>
  );
};

export default Opening;
