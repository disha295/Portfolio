import { lazy, Suspense } from "react";
import ScanHero from "../components/ScanHero";
import WorkIndex from "../components/home/WorkIndex";
import CodeStrip from "../components/home/CodeStrip";
import MatchStrip from "../components/home/MatchStrip";
import Closing from "../components/home/Closing";

const demos = import.meta.glob("../demos/{VisionDemo,RagDemo}.jsx");
const demo = (name) => demos[`../demos/${name}.jsx`] && lazy(demos[`../demos/${name}.jsx`]);
const VisionDemo = demo("VisionDemo");
const RagDemo = demo("RagDemo");

const Home = ({ palette }) => (
  <>
    <ScanHero palette={palette} />
    {VisionDemo && (
      <Suspense fallback={<div className="min-h-screen bg-night" />}>
        <div className="border-t border-onNight/20 bg-night lg:py-8">
          <VisionDemo />
        </div>
      </Suspense>
    )}
    <WorkIndex />
    <CodeStrip />
    {RagDemo && (
      <Suspense fallback={<div className="min-h-screen bg-night" />}>
        <RagDemo />
      </Suspense>
    )}
    <MatchStrip />
    <Closing />
  </>
);

export default Home;
