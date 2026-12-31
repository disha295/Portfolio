import { useRef, useState } from "react";
import HowItWorks from "../../components/study/HowItWorks";
import LoopVideo from "../../components/study/LoopVideo";
import NextProject from "../../components/study/NextProject";
import { Ink, Opening, Out, Say, Shot, Strip, useTint } from "../../components/study/Study";
import VisionDemo from "../../demos/VisionDemo";
import { evidence } from "../../data/evidence";

const SITE = "https://brilliantbuilder.io";

const shots = [
  ["site-bb-rfp", "Step text beside a dark panel listing the sections of a sample RFP", "Step text on the left, a dark product panel with a sample RFP on the right."],
  ["bb-hero-site", "Headline reading Wear the future of construction", "A heavy slab headline with one orange word, centered over a soft glow."],
  ["site-bb-report", "Brilliant Builders website: a report on a tablet in the room", "The report, shown on a tablet inside the room it describes."],
  ["site-bb-verify", "Step text beside a table comparing the contract with the scan", "The same panel two steps later: contract and scan side by side, each row tagged."],
  ["site-bb-quote", "Large sentence on a dark background about tools that have not kept up", "One long sentence on a dark ground. Color changes part way through, and the last words fade back."],
  ["site-bb-helmets", "Two hard hats in a rounded dark video frame on the Brilliant Builders site", "The helmet render fills a rounded frame, with the pause button tucked in its corner."],
  ["site-bbp-hero", "Pilot page headline reading One floor. Thirty days. Your numbers.", "Three short lines over a crane at dusk, the third in orange."],
  ["site-bbp-calc", "Calculator with sliders and a large estimate. The figures are sample data", "Sliders for the assumptions, a large numeral for the estimate. The figures shown are sample data."],
];

const Film = () => {
  const video = useRef(null);
  const [started, setStarted] = useState(false);
  const play = () => {
    setStarted(true);
    video.current.play().catch(() => {});
    video.current.focus();
  };

  return (
    <>
      <video ref={video} controls={started} preload="none" playsInline poster="/media/still-crew.webp" src="/media/bb-film.mp4" aria-label="Brilliant Builders film" tabIndex={started ? 0 : -1} className="mt-14 block aspect-video max-h-[92svh] w-full object-contain" />
      {!started && (
        <p className="gutter">
          <button type="button" onClick={play} className="tl">Play the film</button>
        </p>
      )}
    </>
  );
};

const BrilliantBuilders = () => {
  useTint("brilliant-builders");
  return (
    <article>
      <Opening title={<>I designed and coded <Out href={SITE}>Brilliant Builders</Out>, and built the AI inside its hard hat.</>}>
        <p>The helmet reads the RFP, scans the room in 3D, and lists the doors, windows, AC vents and other fixtures it finds for inspection.</p>
      </Opening>
      <LoopVideo src="/media/bb-prototype.mp4" poster="/media/bb-film-helmets.webp" label="Two Brilliant Builders hard hats turning" className="aspect-[4/3] max-h-[88svh] sm:aspect-video" />

      <HowItWorks />

      <section aria-labelledby="detector" className="py-24 lg:py-36">
        <Say id="detector" title={<>Why did it need <Ink>its own detector?</Ink></>}>
          <p>
            I led model selection for {evidence.classes.value} construction classes and chose RetinaNet over YOLO for class imbalance and multi-scale objects. It reached{" "}
            {evidence.map.value} mAP@0.5, and I deployed it with TorchServe.
          </p>
          <p className="text-stone">mAP@0.5 averages precision across the classes, counting a box as correct only when it overlaps the real object by at least half. 1.0 would be perfect.</p>
        </Say>
        <VisionDemo />
      </section>

      <section aria-labelledby="site" className="py-24 lg:py-36">
        <Say id="site" title={<>I designed and coded <Ink>the website</Ink> too.</>} className="mb-14">
          <p>These are screenshots of brilliantbuilder.io. Drag or swipe across.</p>
        </Say>
        <Strip label="Brilliant Builders website screens">
          {shots.map(([img, alt, note]) => <Shot key={img} img={img} alt={alt} w="1600" h="1000" note={note} />)}
        </Strip>
        <p className="gutter mt-10">
          <a href={SITE} target="_blank" rel="noreferrer" className="btn-primary">Visit brilliantbuilder.io</a>
        </p>
      </section>

      <section aria-labelledby="film" className="pt-24 lg:pt-36">
        <Say id="film" title={<>It was presented at <Ink>Chicago Build Expo</Ink>.</>} />
        <Film />
      </section>
      <NextProject slug="angstrom" />
    </article>
  );
};

export default BrilliantBuilders;
