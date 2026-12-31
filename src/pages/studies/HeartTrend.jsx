import { useRef, useState } from "react";
import EcgDemo, { AnomalyStrip } from "../../demos/EcgDemo";
import NextProject from "../../components/study/NextProject";
import { Ink, Opening, Out, Say, Shot, Strip, useTint } from "../../components/study/Study";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "hearttrend");

const SHOTS = [
  ["heart-overview", "Cardiovascular dashboard with a metric table and two anomaly charts", 1400, 1118],
  ["heart-dashboard", "Dashboard of body weight, fluid intake and heart rate anomalies", 1400, 1050],
  ["heart-sleep", "Sleep, activity and lifestyle dashboard with written notes and charts", 1400, 1050],
  ["heart-nudges", "Weekly written nudges, each under the trend that prompted it", 1400, 1050],
];

const Shots = () => {
  const dialog = useRef(null);
  const [open, setOpen] = useState(SHOTS[0]);
  return (
    <>
      <Strip label="HeartTrend dashboards">
        {SHOTS.map((s) => (
          <Shot
            key={s[0]}
            img={s[0]}
            alt={s[1]}
            w={s[2]}
            h={s[3]}
            onOpen={() => {
              setOpen(s);
              dialog.current.showModal();
            }}
          />
        ))}
      </Strip>
      <dialog
        ref={dialog}
        aria-label={open[1]}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="max-h-[92vh] w-[min(96vw,1400px)] overflow-auto bg-paper p-0 text-ink backdrop:bg-ink/80"
      >
        <form method="dialog" className="sticky top-0 flex items-center justify-between gap-4 bg-paper px-5 py-2">
          <span>{open[1]}</span>
          <button className="tl">Close</button>
        </form>
        <img src={`/media/${open[0]}.webp`} alt={open[1]} className="w-full" />
      </dialog>
    </>
  );
};

const HeartTrend = () => {
  useTint("hearttrend");
  return (
    <article>
      <Opening title={<>I built <Out href={p.link}>HeartTrend</Out> to find the odd day in years of heartbeats.</>}>
        <p>It is my dashboard for long-term Apple Health data. It starts with spotting each beat.</p>
      </Opening>
      <EcgDemo />

      <section aria-label="Anomaly detection" className="py-24 lg:py-36">
        <AnomalyStrip />
      </section>

      <section aria-labelledby="shots" className="py-24 lg:py-36">
        <Say id="shots" title={<>Flags become <Ink>a short weekly nudge</Ink>.</>} className="mb-14">
          <p>I charted the Apple Health export in Tableau and had a large language model write a note on whatever changed. These are the real screens.</p>
        </Say>
        <Shots />
      </section>

      <section aria-labelledby="next" className="pt-24 lg:pt-36">
        <Say id="next" title={<>Some nudges read <Ink>a quiet week</Ink> as too much noise.</>}>
          <p>Next I&rsquo;d check every nudge against the direction of its trend before showing it.</p>
          <p className="pt-4">
            <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary">{p.linkLabel}</a>
          </p>
        </Say>
      </section>
      <NextProject slug="recommendation-system" />
    </article>
  );
};

export default HeartTrend;
