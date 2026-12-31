import RankDemo from "../../demos/RankDemo";
import ProjectPage from "../../components/study/ProjectPage";
import { Block, soft } from "../../components/study/Study";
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

const parts = {
  design: {
    title: "I designed a simple shop front.",
    line: "Ask a question, get product cards.",
    body: (
      <div className="gutter grid items-start gap-6 lg:grid-cols-2">
        <img src="/media/reco-search.webp" alt="Search screen asking What can I help you with, with two example queries" width="1400" height="780" className={`block h-auto w-full ${soft}`} />
        <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className={`block h-auto w-full ${soft}`} />
      </div>
    ),
  },
  code: {
    title: "I built it end to end.",
    line: "A FastAPI backend and a React front end.",
    body: (
      <ol className="gutter">
        {STEPS.map(([name, note]) => (
          <li key={name} className="grid max-w-[62ch] border-t border-line py-4 sm:grid-cols-[9rem_1fr]">
            <span className="font-semibold">{name}</span>
            <span className="text-stone">{note}</span>
          </li>
        ))}
      </ol>
    ),
  },
  ai: {
    title: "It searches by meaning.",
    line: "MiniLM embeddings and FAISS find the match, Llama 3 writes the pitch.",
    body: (
      <>
        <Block title="My last step undid the search" className="mb-8">
          <p>Anything that survives retrieval gets sorted by units sold, so a popular weak match jumps the queue. Drag from meaning to sales and watch the shelf rearrange.</p>
        </Block>
        <RankDemo />
      </>
    ),
  },
  result: {
    title: "Search by need, not by product name.",
    line: "Say what you want a product to do, and it pitches what it found.",
    body: (
      <Block title="What I would fix next">
        <p>Blend closeness with sales, like the slider does, and score the ranking against an evaluation set.</p>
      </Block>
    ),
  },
};

const Recommender = () => <ProjectPage slug="recommendation-system" name="Recommendation System" line="Ask for a drink in plain words and get a match." parts={parts} />;

export default Recommender;
