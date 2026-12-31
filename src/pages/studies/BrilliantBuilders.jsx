import { useEffect, useRef, useState } from "react";
import HowItWorks from "../../components/study/HowItWorks";
import LoopVideo from "../../components/study/LoopVideo";
import NextProject from "../../components/study/NextProject";
import VisionDemo from "../../demos/VisionDemo";
import { evidence } from "../../data/evidence";

const gutter = "px-5 sm:px-8 lg:px-12";

const shots = [
  { img: "site-bb-helmets", alt: "Two hard hats in a rounded dark video frame on the Brilliant Builders site", text: "The helmet render fills a rounded frame, with the pause button tucked in its corner." },
  { img: "bb-hero-site", alt: "Headline reading Wear the future of construction", text: "A heavy slab headline with one orange word, centered over a soft glow." },
  { img: "site-bb-quote", alt: "Large sentence on a dark background about tools that have not kept up", text: "One long sentence on a dark ground. Color changes part way through, and the last words fade back." },
  { img: "site-bb-rfp", alt: "Step text beside a dark panel listing the sections of a sample RFP", text: "Step text on the left, a dark product panel with a sample RFP on the right." },
  { img: "site-bb-verify", alt: "Step text beside a cross-verification table of contract and scan counts", text: "The same panel two steps later: contract and scan counts side by side, each row tagged." },
  { img: "site-bbp-hero", alt: "Pilot page headline reading One floor. Thirty days. Your numbers.", text: "Three short lines over a crane at dusk, the third in orange." },
  { img: "site-bbp-calc", alt: "Calculator with sliders and a large estimate. The figures are sample data", text: "Sliders for the assumptions, a large numeral for the estimate. The figures shown are sample data." },
];

// Desktop: the page scroll drives the strip sideways. Phones and reduced motion: swipe it.
const Filmstrip = () => {
  const wrap = useRef(null);
  const view = useRef(null);
  const track = useRef(null);
  const [travel, setTravel] = useState(0);

  useEffect(() => {
    const mq = matchMedia("(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
    const measure = () => setTravel(mq.matches && track.current ? Math.max(0, track.current.scrollWidth - view.current.clientWidth) : 0);
    const ro = new ResizeObserver(measure);
    ro.observe(track.current);
    ro.observe(view.current);
    mq.addEventListener("change", measure);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", measure);
    };
  }, []);

  useEffect(() => {
    const move = () => {
      const x = travel ? Math.min(travel, Math.max(0, -wrap.current.getBoundingClientRect().top)) : 0;
      track.current.style.transform = `translateX(${-x}px)`;
    };
    move();
    addEventListener("scroll", move, { passive: true });
    return () => removeEventListener("scroll", move);
  }, [travel]);

  // Keyboard focus scrolls the page so the focused shot is in view
  const reveal = (e) => {
    if (!travel || !e.target.matches(":focus-visible")) return;
    view.current.scrollLeft = 0;
    window.scrollTo(0, wrap.current.offsetTop + Math.min(travel, e.target.offsetLeft - 48));
  };

  return (
    <section ref={wrap} aria-labelledby="site" style={travel ? { height: `calc(100vh + ${travel}px)` } : undefined}>
      <div ref={view} className={travel ? "sticky top-0 flex h-screen flex-col justify-center overflow-hidden" : "py-16"}>
        <div className={`${gutter} mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-2`}>
          <h2 id="site" className="font-slab text-5xl font-extrabold leading-[0.95] sm:text-7xl xl:text-8xl">I designed and coded it.</h2>
          <p className="max-w-[30ch] text-[17px] text-stone">brilliantbuilder.io, shown in screenshots. {travel ? "Keep scrolling." : "Swipe across."}</p>
        </div>
        <div className={travel ? "" : "snap-x snap-mandatory scroll-px-5 overflow-x-auto pb-4"}>
          <ul ref={track} className={`flex w-max items-start gap-5 will-change-transform lg:gap-10 ${gutter}`}>
            {shots.map((s, i) => (
              <li key={s.img} className={`w-[85vw] shrink-0 snap-start sm:w-[70vw] lg:w-[min(62vw,95vh)] ${i % 2 ? "lg:mt-12" : ""}`}>
                <a href="https://brilliantbuilder.io" target="_blank" rel="noreferrer" data-snap="visit site" onFocus={reveal} className="block">
                  <img src={`/media/${s.img}.webp`} alt={`${s.alt}. Opens brilliantbuilder.io`} width="1600" height="1000" loading="lazy" className="block h-auto w-full border border-line" />
                </a>
                <p className="mt-3 max-w-[52ch] text-[15px] text-stone">{s.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

const Film = () => {
  const video = useRef(null);
  const [started, setStarted] = useState(false);
  const play = () => {
    setStarted(true);
    video.current.play().catch(() => {});
    video.current.focus();
  };

  return (
    <section aria-labelledby="film" className="bg-night text-onNight">
      <div className="relative">
        <video ref={video} controls={started} preload="none" playsInline poster="/media/still-crew.webp" src="/media/bb-film.mp4" aria-label="Brilliant Builders film" tabIndex={started ? 0 : -1} className="block aspect-video max-h-[92svh] w-full bg-night object-contain" />
        {!started && (
          <button type="button" onClick={play} data-snap="play film" className="group absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-r from-accent to-accent2 text-onAccent transition duration-200 group-hover:scale-110 group-active:scale-95 sm:h-36 sm:w-36">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 h-8 w-8 fill-current sm:h-14 sm:w-14"><path d="M6 3.5v17L21 12z" /></svg>
            </span>
            <span className="sr-only">Play the film</span>
          </button>
        )}
      </div>
      <h2 id="film" className={`${gutter} py-8 font-slab text-3xl font-extrabold sm:text-5xl`}>Presented at Chicago Build Expo.</h2>
    </section>
  );
};

const BrilliantBuilders = () => (
  <article>
    <header className="bg-night pb-14 text-onNight lg:pb-20">
      <div className="relative aspect-[4/3] w-full sm:aspect-auto sm:h-[62svh]">
        <LoopVideo src="/media/bb-prototype.mp4" poster="/media/bb-film-helmets.webp" label="Two Brilliant Builders hard hats turning" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-night via-night/70 to-transparent" />
      </div>
      <div className={`relative grid gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:gap-14 ${gutter}`}>
        <h1 className="pointer-events-none -mt-[0.5em] font-slab text-[clamp(4rem,15vw,9rem)] font-extrabold leading-[0.85] [text-shadow:0_2px_24px_rgb(var(--night)/0.55)] lg:text-[clamp(6rem,11.5vw,13rem)]">
          Brilliant
          <br />
          Builders
        </h1>
        <div className="lg:pt-6">
          <p className="max-w-[22ch] font-slab text-3xl font-extrabold leading-tight xl:text-4xl">A hard hat that checks the building against the contract.</p>
          <p className="mt-4 max-w-[46ch] text-[17px]">I built the AI pipeline, and I designed and coded the website.</p>
          <a href="https://brilliantbuilder.io" target="_blank" rel="noreferrer" className="btn-primary mt-5 active:scale-[0.97]">Visit brilliantbuilder.io</a>
        </div>
      </div>
    </header>

    <HowItWorks />

    <section aria-label="Why it needed its own model" className="bg-night text-onNight">
      <div className="lg:pt-12">
        <VisionDemo />
      </div>
      <div className={`${gutter} grid gap-8 pb-20 pt-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pb-28`}>
        <div>
          <p className="font-slab text-[clamp(6rem,20vw,17rem)] font-extrabold leading-none text-accent">{evidence.map.value}</p>
          <p className="max-w-[48ch] text-[15px]">
            mAP@0.5 averages precision across the classes, counting a box as correct only when it overlaps the real object by at least half; 1.0 would be perfect.
          </p>
        </div>
        <p className="max-w-[40ch] text-xl leading-relaxed sm:text-2xl">
          That is why the job needed its own detector. I led model selection for {evidence.classes.value} construction classes and chose RetinaNet over YOLO for class imbalance and multi-scale objects. It reached {evidence.map.value} mAP@0.5, and I deployed it with TorchServe.
        </p>
      </div>
    </section>

    <Filmstrip />
    <Film />
    <NextProject to="/work/angstrom" title="Angstrom Design + Build" />
  </article>
);

export default BrilliantBuilders;
