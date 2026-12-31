import ChunkDemo from "../../demos/ChunkDemo";
import RagDemo from "../../demos/RagDemo";
import ProjectPage from "../../components/study/ProjectPage";
import { Block, soft } from "../../components/study/Study";
import { evidence } from "../../data/evidence";
import projects from "../../data/projects";

const p = projects.find((x) => x.slug === "hr-chatbot");

const parts = {
  design: {
    title: "One question box.",
    line: "Add a link or a PDF, then ask.",
    body: (
      <div className="gutter">
        <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className={`block h-auto w-full max-w-[60rem] ${soft}`} />
      </div>
    ),
  },
  code: {
    title: "I built the pipeline.",
    line: "LangChain loads and splits the documents, ChromaDB stores them.",
    body: (
      <>
        <Block title="Cut the page badly and the answer breaks in two" className="mb-8" />
        <ChunkDemo />
      </>
    ),
  },
  ai: {
    title: "I tuned and tested the answers.",
    line: "Llama 3, with a labelled set scored on precision, recall and F1.",
    body: (
      <>
        <Block title="Measured, not guessed" className="mb-16">
          <p>I set up precision, recall, F1 and confusion matrix scoring for every model and prompt change. It was the team&rsquo;s first metrics-driven review.</p>
          <p>For a document Q&amp;A feature, I fenced the model in so it answers only from the uploaded course material.</p>
          <p>Below is the same retrieval idea running on my own resume and work, not on HR documents.</p>
        </Block>
        <RagDemo level="h3" />
      </>
    ),
  },
  result: {
    title: `Built to take on ${evidence.hrQueries.value} HR questions a month.`,
    line: "That was the target: questions off people\u2019s desks.",
    body: (
      <Block title="What I would fix next">
        <p>The code defines a history-aware retriever, but the answer path skips it, so follow-ups suffer.</p>
        <p>Answers should show which page or PDF they came from. The index should persist instead of rebuilding every session.</p>
      </Block>
    ),
  },
};

const HrChatbot = () => (
  <ProjectPage slug="hr-chatbot" name="HR Chatbot" line="Answers HR questions from university web pages and PDFs." parts={parts} />
);

export default HrChatbot;
