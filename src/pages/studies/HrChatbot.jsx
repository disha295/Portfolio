import ChunkDemo from "../../demos/ChunkDemo";
import RagDemo from "../../demos/RagDemo";
import NextProject from "../../components/study/NextProject";
import { Ink, Opening, Out, Say, Uncover, useTint } from "../../components/study/Study";
import { evidence } from "../../data/evidence";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "hr-chatbot");

const HrChatbot = () => {
  useTint("hr-chatbot");
  return (
    <article>
      <Opening title={<>I built an <Out href={p.link}>HR Chatbot</Out>, and it is only as good as what it retrieves.</>}>
        <p>It answers HR questions from university web pages and PDFs, using LangChain, ChromaDB and Llama 3. I was a machine learning engineer at the University of Illinois Springfield.</p>
      </Opening>
      <Uncover className="mx-auto w-full lg:w-[86vw]">
        <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className="block h-auto w-full" />
      </Uncover>

      <section aria-label="Retrieval, running on my resume" className="py-24 lg:py-36">
        <RagDemo />
      </section>

      <section aria-labelledby="cut" className="py-24 lg:py-36">
        <Say id="cut" title={<>Cut the page badly and <Ink>the answer breaks in two</Ink>.</>} className="mb-14" />
        <ChunkDemo />
      </section>

      <section aria-labelledby="measured" className="py-24 lg:py-36">
        <Say id="measured" title={<>I set out to take <Ink>{evidence.hrQueries.value} HR queries a month</Ink> off people&rsquo;s desks.</>}>
          <p>I built a labeled evaluation set and tuned retrieval and prompts against it.</p>
          <p>I set up precision, recall, F1 and confusion matrix scoring for every model and prompt change. It was the team&rsquo;s first metrics-driven review.</p>
          <p>For a document Q&amp;A feature, I fenced the model in so it answers only from the uploaded course material.</p>
        </Say>
      </section>

      <section aria-labelledby="next" className="py-24 lg:py-36">
        <Say id="next" title={<>Next, I&rsquo;d fix how it handles <Ink>follow-ups</Ink>.</>}>
          <p>The code defines a history-aware retriever, but the answer path skips it.</p>
          <p>Answers should show which page or PDF they came from. The index should persist instead of rebuilding every session.</p>
          <p className="pt-4">
            <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary">{p.linkLabel}</a>
          </p>
        </Say>
      </section>
      <NextProject slug="hearttrend" />
    </article>
  );
};

export default HrChatbot;
