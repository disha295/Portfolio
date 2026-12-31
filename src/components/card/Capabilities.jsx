import { useState } from "react";
import corpus from "../../data/corpus";

// label | alias as written in corpus.js. Size: the big ones are what I am hired for.
const groups = `RAG|rag;Llama 3|llama;LangChain|langchain;FAISS|faiss;ChromaDB|chromadb;embeddings|embeddings;Qwen2.5|qwen;vector search|vector search;prompt engineering|prompt engineering;grounding|grounding;guardrails|guardrails;LLM-as-judge|llm-as-judge;retrieval metrics (hit@k, MRR)|retrieval metrics
Python|python;evaluation|evaluation;PyTorch|pytorch;scikit-learn|scikit-learn;Hugging Face|hugging face;precision, recall, F1|precision and recall;computer vision|computer vision;RetinaNet|retinanet;ResNet-50|resnet;OpenCV|opencv;SLAM|orb-slam;GTSAM|gtsam;Open3D|open3d;Jetson Nano|jetson
SQL|sql;TypeScript|typescript;JavaScript|javascript;DuckDB|duckdb;PostgreSQL|postgresql;MySQL|mysql;MongoDB|mongodb;ETL|etl;data quality|data quality;Airflow|airflow
Docker|docker;self-hosted GPU inference|self-hosted inference;TorchServe|torchserve;Jenkins CI/CD|jenkins;Git|git
Next.js|next.js;React|react;React Native|react native;Node.js|node.js;FastAPI|fastapi;REST APIs|rest apis;Prisma|prisma;Angular|angular;web design|web design;Framer|framer`
  .split("\n")
  .flatMap((row) => row.split(";").map((s) => s.split("|")));

const projects = ["Brilliant Builders", "Angstrom", "HR Chatbot", "Innovise Technology", "Ness Digital Engineering"];
const uses = Object.fromEntries(
  groups.map(([label, key]) => [label, new Set(corpus.filter((c) => !c.listed && c.skills.includes(key) && projects.includes(c.project)).map((c) => c.project))])
);
const Capabilities = () => {
  const [on, setOn] = useState(null); // {skill} or {project}
  const lit = (label) => !on || on.skill === label || uses[label].has(on.project);
  const used = (p) => !on || on.project === p || Boolean(on.skill && uses[on.skill].has(p));
  const bind = (value) => ({
    onPointerEnter: (e) => e.pointerType === "mouse" && setOn(value),
    onFocus: () => setOn(value),
    onClick: () => setOn(value),
  });
  const item = "min-h-[44px] min-w-[44px] text-left underline-offset-[6px] transition-colors active:opacity-55 aria-pressed:underline";
  const tone = (isLit) => (!on ? "text-ink" : isLit ? "font-semibold text-accentText" : "text-stone");
  return (
    <div onPointerLeave={(e) => e.pointerType === "mouse" && setOn(null)} onKeyDown={(e) => e.key === "Escape" && setOn(null)}>
      <ul aria-label="Where I used them" className="flex flex-wrap gap-x-8">
        {projects.map((p) => (
          <li key={p}>
            <button type="button" {...bind({ project: p })} aria-pressed={on?.project === p} className={`${item} ${tone(used(p))}`}>
              {p}
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-4 min-h-[3.5rem] max-w-[62ch] text-stone">
        {on?.skill && (uses[on.skill].size ? `${on.skill}: used at ${[...uses[on.skill]].join(", ")}.` : `${on.skill}: listed in my skills, not tied to a project here.`)}
        {on?.project && `Lit: what I used at ${on.project}.`}
        {!on && "Pick a skill to see where I used it, or a place to see what I used there."}
      </p>
      <ul className="mt-6 flex flex-wrap gap-x-7">
        {groups.map(([label]) => (
          <li key={label}>
            <button type="button" data-snap="off" {...bind({ skill: label })} aria-pressed={on?.skill === label} className={`${item} ${tone(lit(label))}`}>
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Capabilities;
