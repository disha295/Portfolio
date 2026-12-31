import { useRef, useState } from "react";
import EcgDemo, { AnomalyStrip } from "../../demos/EcgDemo";
import NextProject from "../../components/study/NextProject";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "hearttrend");
const gutter = "px-5 sm:px-8 lg:px-12";

const SHOTS = [
  ["heart-overview", "Cardiovascular dashboard with a metric table and two anomaly charts", "relative z-10 w-full lg:w-[58%]"],
  ["heart-dashboard", "Dashboard of body weight, fluid intake and heart rate anomalies", "relative z-20 ml-auto -mt-6 w-[88%] lg:-mt-[30%] lg:w-[50%]"],
  ["heart-sleep", "Sleep, activity and lifestyle dashboard with written notes and charts", "relative z-30 -mt-6 w-[84%] lg:ml-[6%] lg:-mt-[6%] lg:w-[46%]"],
  ["heart-nudges", "Weekly written nudges, each under the trend that prompted it", "relative z-40 ml-auto -mt-6 w-[74%] lg:-mt-[24%] lg:w-[40%]"],
];

const Shots = () => {
  const dialog = useRef(null);
  const [open, setOpen] = useState(SHOTS[0]);
  return (
    <>
      <div className="mt-12">
        {SHOTS.map((s) => (
          <button
            key={s[0]}
            type="button"
            data-snap="zoom"
            onClick={() => {
              setOpen(s);
              dialog.current.showModal();
            }}
            className={`block cursor-zoom-in border-4 border-paper shadow-xl transition-transform duration-200 hover:z-50 hover:scale-[1.02] focus-visible:z-50 active:scale-[0.99] ${s[2]}`}
          >
            <img src={`/media/${s[0]}.webp`} alt={`${s[1]}. Open larger.`} loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label={open[1]}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="max-h-[92vh] w-[min(96vw,1400px)] overflow-auto bg-paper p-0 text-ink backdrop:bg-ink/80"
      >
        <form method="dialog" className="sticky top-0 flex items-center justify-between gap-4 bg-paper px-4 py-2">
          <span className="text-[15px]">{open[1]}</span>
          <button className="btn-primary active:scale-[0.97]">Close</button>
        </form>
        <img src={`/media/${open[0]}.webp`} alt={open[1]} className="w-full" />
      </dialog>
    </>
  );
};

const HeartTrend = () => (
  <article>
    <div className="bg-night pb-16 text-onNight">
      <header className={`${gutter} grid gap-6 pb-6 pt-12 lg:grid-cols-12 lg:items-end`}>
        <h1 className="font-slab text-[clamp(3rem,7.5vw,7.5rem)] font-extrabold leading-[0.93] lg:col-span-9">
          Finding the odd day in years of heartbeats.
        </h1>
        <p className="text-lg leading-relaxed lg:col-span-3">
          <strong className="block text-accent">{p.title}</strong>
          My dashboard for long-term Apple Health data. It starts with spotting each beat.
        </p>
      </header>
      <EcgDemo />
    </div>

    <section aria-label="Anomaly detection" className={`${gutter} py-20 lg:py-32`}>
      <AnomalyStrip />
    </section>

    <section aria-labelledby="shots" className={gutter}>
      <div className="grid gap-6 lg:grid-cols-12">
        <h2 id="shots" className="font-slab text-4xl font-extrabold leading-tight sm:text-6xl lg:col-span-7">
          Flags become a short weekly nudge.
        </h2>
        <p className="text-lg leading-relaxed lg:col-span-4 lg:col-start-9 lg:self-end">
          I charted the Apple Health export in Tableau and had a large language model write a note on whatever changed. These are the real screens.
        </p>
      </div>
      <Shots />
    </section>

    <section aria-labelledby="next" className={`${gutter} py-20 lg:py-28`}>
      <h2 id="next" className="max-w-[20ch] font-slab text-3xl font-extrabold leading-tight sm:text-5xl">
        Some nudges read a quiet week as too much noise.
      </h2>
      <p className="mt-5 max-w-prose text-lg">Next I&rsquo;d check every nudge against the direction of its trend before showing it.</p>
      <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary mt-8 active:scale-[0.97]">
        {p.linkLabel}
      </a>
    </section>
    <NextProject to="/work/recommendation-system" title="Recommendation System" />
  </article>
);

export default HeartTrend;
