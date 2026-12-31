import RankDemo from "../../demos/RankDemo";
import NextProject from "../../components/study/NextProject";
import { Ink, Opening, Out, Say, Uncover, useTint } from "../../components/study/Study";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "recommendation-system");

const STEPS = [
  ["query", "A plain request, like a tea for relaxation."],
  ["embed", "all-MiniLM-L6-v2 turns it into numbers."],
  ["FAISS", "A flat index returns the nearest products."],
  ["filter", "Keep category matches, else related effects."],
  ["Llama 3", "One sentence per product, through Ollama."],
  ["rank", "Sort by units sold, similarity order dropped."],
];

const Recommender = () => {
  useTint("recommendation-system");
  return (
    <article>
      <Opening title={<>I built a <Out href={p.link}>Recommendation System</Out>, where the closest match and the best seller are rarely the same thing.</>}>
        <p>Drag from meaning to sales and watch the shelf rearrange.</p>
      </Opening>
      <RankDemo />

      <section aria-labelledby="screens" className="py-24 lg:py-36">
        <Say id="screens" title={<>You ask in <Ink>plain words</Ink>, and it pitches what it found.</>} className="mb-14" />
        <Uncover className="mx-auto w-full lg:w-[86vw]">
          <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className="block h-auto w-full" />
        </Uncover>
        <Uncover className="mx-auto mt-4 w-full lg:w-[86vw]">
          <img src="/media/reco-search.webp" alt="Search screen asking What can I help you with, with two example queries" width="1400" height="780" className="block h-auto w-full" />
        </Uncover>
      </section>

      <section aria-labelledby="pipe" className="pt-24 lg:pt-36">
        <Say id="pipe" title={<>My last step undid the search: <Ink>it ranked by sales alone</Ink>.</>}>
          <p>Anything that survives retrieval gets sorted by units sold, so a popular weak match jumps the queue. I&rsquo;d blend the two scores, like the slider does.</p>
        </Say>
        <ol className="gutter mt-14">
          {STEPS.map(([name, note]) => (
            <li key={name} className="grid max-w-[62ch] border-t border-line py-4 sm:grid-cols-[9rem_1fr]">
              <span className="font-semibold">{name}</span>
              <span className="text-stone">{note}</span>
            </li>
          ))}
        </ol>
        <div className="gutter mt-10">
          <p className="max-w-[62ch]">I wrapped it in a FastAPI backend and a React front end.</p>
          <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary mt-8">{p.linkLabel}</a>
        </div>
      </section>
      <NextProject slug="brilliant-builders" />
    </article>
  );
};

export default Recommender;
