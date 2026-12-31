import detections from "../../data/detections.json";
import { evidence } from "../../data/evidence";

const dog = detections["disha-1"].found[1].score;

const Opening = ({ links }) => (
  <header className="gutter grid items-center gap-x-16 gap-y-8 pb-12 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:pb-16 lg:pt-14">
    <div>
      <h1 className="text-name">Disha Shetiya</h1>
      <p className="mt-2 text-sub font-normal text-stone">AI engineer who designs, in Chicago</p>
      <div className="mt-6 max-w-[58ch] space-y-3">
        <p>I build LLM and RAG systems, evaluate them, and design the interfaces people use them through. Since July 2025 I have been an AI Developer at Angstrom, and I have a Master&rsquo;s in Computer Science from the University of Illinois Springfield.</p>
        <p>My pipeline cut RFP review time by {evidence.reviewTime.value} across {evidence.rfps.value} RFPs.</p>
      </div>
      {links}
    </div>
    <figure className="max-w-[14rem] sm:max-w-[22rem]">
      <img src="/media/disha-1.webp" alt="Disha holding a fluffy white dog" width="900" height="1601" className="aspect-[4/5] w-full rounded-xl object-cover object-[50%_35%] shadow-[0_18px_48px_-24px_rgb(16_28_74/0.28)]" />
      <figcaption className="mt-3 text-label text-stone">
        A vision model (yolos-tiny, run in advance) is only {Math.round(dog * 100)}% sure about the dog. I am 100% sure.
      </figcaption>
    </figure>
  </header>
);

export default Opening;
