import detections from "../../data/detections.json";
import useInView from "../../interaction/useInView";

const dog = detections["disha-1"].found[1].score;

const Opening = ({ links }) => {
  const [ref, seen] = useInView({ once: true, threshold: 0.05 });
  return (
    <header className="grid items-end gap-10 pt-10 lg:grid-cols-2 lg:gap-12 lg:pr-12 lg:pt-16">
      <figure ref={ref}>
        <img src="/media/disha-1.webp" alt="Disha holding a fluffy white dog" width="900" height="1601" data-seen={seen} className="reveal aspect-[4/5] w-full object-cover object-[50%_35%] lg:aspect-[14/15] lg:object-[50%_25%]" />
        <figcaption className="gutter mt-3 text-stone">
          A vision model (yolos-tiny, run in advance) is only {Math.round(dog * 100)}% sure about the dog. I am 100% sure.
        </figcaption>
      </figure>
      <div className="gutter lg:!px-0 lg:pb-16">
        <h1 className="text-big text-stone">
          I am <span className="text-ink">Disha Shetiya</span>, an AI engineer who designs, in Chicago.
        </h1>
        <p className="mt-8 max-w-[62ch]">I build LLM and RAG systems, evaluate them, and design the interfaces people use them through.</p>
        <p className="mt-4 max-w-[62ch]">Since July 2025 I have been an AI Developer at Angstrom.</p>
        {links}
      </div>
    </header>
  );
};

export default Opening;
