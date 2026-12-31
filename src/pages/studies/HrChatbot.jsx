import ChunkDemo from "../../demos/ChunkDemo";
import RagDemo from "../../demos/RagDemo";
import NextProject from "../../components/study/NextProject";
import { evidence } from "../../data/evidence";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "hr-chatbot");
const gutter = "px-5 sm:px-8 lg:px-12";

const HrChatbot = () => (
  <article>
    <header className={`${gutter} pb-14 pt-12 lg:pt-20`}>
      <h1 className="max-w-[13ch] font-slab text-[clamp(3rem,9vw,9rem)] font-extrabold leading-[0.92]">
        A chatbot is only as good as what it retrieves.
      </h1>
      <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_28rem]">
        <p className="self-end font-semibold text-accentText">
          {p.title}, {p.role}
        </p>
        <p className="text-lg leading-relaxed">
          I built an HR question bot with LangChain, ChromaDB and Llama 3. Try the retrieval step below, running on my own resume.
        </p>
      </div>
    </header>

    <RagDemo />

    <section aria-labelledby="cut" className={`${gutter} py-20 lg:py-32`}>
      <h2 id="cut" className="mb-12 max-w-[18ch] font-slab text-4xl font-extrabold leading-tight sm:text-6xl">
        Cut the page badly and the answer breaks in two.
      </h2>
      <ChunkDemo />
    </section>

    <section aria-labelledby="measured" className={gutter}>
      <p className="font-slab text-[clamp(6rem,26vw,24rem)] font-extrabold leading-[0.8] text-accentText">{evidence.hrQueries.value}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <h2 id="measured" className="font-slab text-3xl font-extrabold leading-tight sm:text-4xl lg:col-span-6">
          HR queries a month I set out to take off people&rsquo;s desks.
        </h2>
        <div className="space-y-4 text-lg leading-relaxed lg:col-span-5 lg:col-start-8">
          <p>I built a labeled evaluation set and tuned retrieval and prompts against it.</p>
          <p>
            I set up precision, recall, F1 and confusion matrix scoring for every model and prompt change. It was the team&rsquo;s first
            metrics-driven review.
          </p>
          <p>For a document Q&amp;A feature, I fenced the model in so it answers only from the uploaded course material.</p>
        </div>
      </div>
    </section>

    <figure className="mt-20 lg:mt-28">
      <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} loading="lazy" className="aspect-[4/3] w-full object-cover object-[72%_28%] sm:aspect-[21/9]" />
    </figure>

    <section aria-labelledby="next" className={`${gutter} grid gap-8 py-20 lg:grid-cols-12 lg:py-28`}>
      <h2 id="next" className="font-slab text-4xl font-extrabold leading-tight sm:text-5xl lg:col-span-5">
        Next, I&rsquo;d fix how it handles follow-ups.
      </h2>
      <ul className="space-y-4 text-lg lg:col-span-6 lg:col-start-7">
        <li>The code defines a history-aware retriever, but the answer path skips it.</li>
        <li>Answers should show which page or PDF they came from.</li>
        <li>The index should persist instead of rebuilding every session.</li>
        <li className="pt-4">
          <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary active:scale-[0.97]">
            {p.linkLabel}
          </a>
        </li>
      </ul>
    </section>
    <NextProject to="/work/hearttrend" title="HeartTrend" />
  </article>
);

export default HrChatbot;
