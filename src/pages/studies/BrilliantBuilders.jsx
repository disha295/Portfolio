import { useRef, useState } from "react";
import LoopVideo from "../../components/study/LoopVideo";
import ProjectPage from "../../components/study/ProjectPage";
import Reads from "../../components/study/Reads";
import { Block, Shot, Strip, soft } from "../../components/study/Study";
import InspectRoom from "../../demos/InspectRoom";
import VisionDemo from "../../demos/VisionDemo";
import { evidence } from "../../data/evidence";

const design = [
  ["bb-hero-site", "Headline reading Wear the future of construction", "A heavy slab headline with one orange word, centered over a soft glow."],
  ["site-bb-rfp", "Step text beside a dark panel listing the sections of a sample RFP", "Step text on the left, a dark product panel with a sample RFP on the right."],
  ["site-bb-report", "Brilliant Builders website: a report on a tablet in the room", "The report, shown on a tablet inside the room it describes."],
  ["site-bb-quote", "Large sentence on a dark background about tools that have not kept up", "One long sentence on a dark ground. Color changes part way through, and the last words fade back."],
  ["site-bb-helmets", "Two hard hats in a rounded dark video frame on the Brilliant Builders site", "The helmet render fills a rounded frame, with the pause button tucked in its corner."],
  ["site-bbp-hero", "Pilot page headline reading One floor. Thirty days. Your numbers.", "Three short lines over a crane at dusk, the third in orange."],
];
const code = [
  ["site-bbp-calc", "Calculator with sliders and a large estimate. The figures are sample data", "Sliders for the assumptions, a large numeral for the estimate. The figures shown are sample data."],
  ["site-bb-verify", "Step text beside a table comparing the contract with the scan", "The same panel two steps later: contract and scan side by side, each row tagged."],
];

const Screens = ({ label, shots }) => (
  <Strip label={label}>
    {shots.map(([img, alt, note]) => <Shot key={img} img={img} alt={alt} w="1600" h="1000" note={note} />)}
  </Strip>
);

const Film = () => {
  const video = useRef(null);
  const [started, setStarted] = useState(false);
  const play = () => {
    setStarted(true);
    video.current.play().catch(() => {});
    video.current.focus();
  };

  return (
    <div className="gutter mt-6">
      <video ref={video} controls={started} preload="none" playsInline poster="/media/still-crew.webp" src="/media/bb-film.mp4" aria-label="Brilliant Builders film" tabIndex={started ? 0 : -1} className={`block aspect-video w-full max-w-[64rem] object-cover ${soft}`} />
      {!started && (
        <button type="button" onClick={play} className="tl">Play the film</button>
      )}
    </div>
  );
};

const parts = {
  design: {
    title: "I designed the website.",
    line: "Story, layout, type and motion for brilliantbuilder.io. Drag or swipe across.",
    body: (
      <>
        <Screens label="Brilliant Builders website screens" shots={design} />
        <div className="mt-8 max-w-[64rem]">
          <LoopVideo src="/media/bb-prototype.mp4" poster="/media/bb-film-helmets.webp" label="Two Brilliant Builders hard hats turning" className="aspect-video" />
        </div>
      </>
    ),
  },
  code: {
    title: "I coded it, too.",
    line: "I built the site and the pipeline that turns an RFP into a clear scope.",
    body: <Screens label="Screens from the site I coded" shots={code} />,
  },
  ai: {
    title: "I built the AI.",
    line: "RAG on self-hosted Llama 3 and FAISS, and model selection for 54 construction classes with RetinaNet.",
    body: (
      <>
        <Block title="Why it needed its own detector">
          <p>
            I led model selection for {evidence.classes.value} construction classes and chose RetinaNet over YOLO for class imbalance and multi-scale objects. It reached{" "}
            {evidence.map.value} mAP@0.5, and I deployed it with TorchServe.
          </p>
          <p>mAP@0.5 averages precision across the classes, counting a box as correct only when it overlaps the real object by at least half. 1.0 would be perfect.</p>
        </Block>
        <VisionDemo />
        <Block title="It finds what is in the room" className="mt-20">
          <p>I built the SLAM pipeline that rebuilds the room as a point cloud while you walk. It finds doors, windows, AC vents and other fixtures and turns them into an inspection list. Look around to find the rest.</p>
        </Block>
        <InspectRoom />
        <Block title="It reads the contract" className="mt-20">
          <p>A self-hosted RAG pipeline on Llama 3, FAISS and bge-small.</p>
        </Block>
        <Reads />
      </>
    ),
  },
  result: {
    title: "RFP review time cut by about 85%.",
    line: `Across ${evidence.rfps.value} RFPs. It supported ${evidence.wins.value} contract wins, and live 3D mapping runs at ${evidence.slam.value} on a Jetson Nano.`,
    body: (
      <>
        <Block title="Presented at Chicago Build Expo" />
        <Film />
      </>
    ),
  },
};

const BrilliantBuilders = () => (
  <ProjectPage slug="brilliant-builders" name="Brilliant Builders" line="A smart hard hat that reads the contract and lists what it finds on site for inspection." parts={parts} />
);

export default BrilliantBuilders;
