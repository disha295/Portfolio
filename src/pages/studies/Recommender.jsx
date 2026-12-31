import RankDemo from "../../demos/RankDemo";
import NextProject from "../../components/study/NextProject";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "recommendation-system");
const gutter = "px-5 sm:px-8 lg:px-12";

const STEPS = [
  ["query", "a plain request, like a tea for relaxation"],
  ["embed", "all-MiniLM-L6-v2 turns it into numbers"],
  ["FAISS", "a flat index returns the nearest products"],
  ["filter", "keep category matches, else related effects"],
  ["Llama 3", "one sentence per product, through Ollama"],
  ["rank", "sort by units sold, similarity order dropped"],
];

const Recommender = () => (
  <article>
    <div className="bg-night text-onNight">
      <div className={`${gutter} grid gap-12 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16 lg:py-20`}>
        <header className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-5 font-semibold text-accent">{p.title}</p>
          <h1 className="font-slab text-[clamp(3rem,5.6vw,6.25rem)] font-extrabold leading-[0.95]">
            The closest match and the best seller are rarely the same thing.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">Drag from meaning to sales and watch the shelf rearrange.</p>
        </header>
        <RankDemo />
      </div>
    </div>

    <section aria-labelledby="pipe" className={`${gutter} py-20 lg:py-28`}>
      <h2 id="pipe" className="max-w-[22ch] font-slab text-3xl font-extrabold leading-tight sm:text-5xl">
        My last step undid the search: it ranked by sales alone.
      </h2>
      <p className="mt-5 max-w-prose text-lg">
        Anything that survives retrieval gets sorted by units sold, so a popular weak match jumps the queue. I&rsquo;d blend the two scores, like
        the slider does.
      </p>
      <ol className="mt-12 grid gap-y-6 sm:grid-cols-3 lg:flex">
        {STEPS.map(([name, note], i) => (
          <li key={name} data-snap="" className={`border-t-2 pr-4 pt-3 lg:flex-1 ${i === STEPS.length - 1 ? "border-accentText" : "border-ink"}`}>
            <span className="font-mono text-lg font-bold">
              {name} {i < STEPS.length - 1 && <span aria-hidden="true">→</span>}
            </span>
            <span className="mt-1 block text-[15px] text-stone">{note}</span>
          </li>
        ))}
      </ol>
      <p className="mt-10 max-w-prose text-lg">I wrapped it in a FastAPI backend and a React front end.</p>
      <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary mt-6 active:scale-[0.97]">
        {p.linkLabel}
      </a>
    </section>

    <div className={`${gutter} pb-20`}>
      <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} loading="lazy" className="ml-auto aspect-[16/9] w-full object-cover object-top lg:w-[82%]" />
      <img src="/media/reco-search.webp" alt="Search screen asking What can I help you with, with two example queries" loading="lazy" className="relative -mt-10 w-[70%] border-4 border-paper shadow-xl lg:-mt-40 lg:w-[42%]" />
    </div>
    <NextProject to="/work/brilliant-builders" title="Brilliant Builders" />
  </article>
);

export default Recommender;
