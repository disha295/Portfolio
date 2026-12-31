import { useRef, useState } from "react";
import EcgDemo, { AnomalyStrip } from "../../demos/EcgDemo";
import ProjectPage from "../../components/study/ProjectPage";
import { Block, Shot, Strip, soft } from "../../components/study/Study";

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
        {SHOTS.slice(0, 3).map((s) => (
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
        className="max-h-[92vh] w-[min(96vw,1400px)] overflow-auto rounded-xl bg-paper p-0 text-ink backdrop:bg-ink/80"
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

const parts = {
  design: {
    title: "I designed the dashboards.",
    line: "Heart, sleep and activity trends in Tableau. Open one to see it larger.",
    body: <Shots />,
  },
  code: {
    title: "I wrote the signal code.",
    line: "Python that filters a heartbeat and finds each beat. This browser version runs on a synthetic signal.",
    body: <EcgDemo />,
  },
  ai: {
    title: "A language model writes the note.",
    line: "It turns an unusual change into a short weekly nudge.",
    body: (
      <>
        <div className="gutter mb-16">
          <img src="/media/heart-nudges.webp" alt={SHOTS[3][1]} width="1400" height="1050" loading="lazy" className={`block h-auto w-full max-w-[52rem] ${soft}`} />
        </div>
        <AnomalyStrip />
      </>
    ),
  },
  result: {
    title: "Unusual days stand out.",
    line: "Years of Apple Health data become a few days worth a second look.",
    body: (
      <Block title="What I would fix next">
        <p>Some nudges read a quiet week as too much noise. I&rsquo;d check every nudge against the direction of its trend before showing it.</p>
      </Block>
    ),
  },
};

const HeartTrend = () => <ProjectPage slug="hearttrend" name="HeartTrend" line="Years of Apple Health data, made readable." parts={parts} />;

export default HeartTrend;
