// Pure matching functions, used by the /match page, its worker and scripts/eval-match.mjs.
export const EMBED_MODEL = "Xenova/bge-small-en-v1.5";
export const RESUME_YEARS = 2; // the resume says "2+ years"
// Tuned on the dev job descriptions in scripts/eval-match.mjs. cosMatch is set higher than the dev
// optimum (about 0.63) on purpose: similar meaning alone should rarely claim a match.
export const THRESHOLDS = { lexPartial: 0.4, lexMatch: 0.6, cosPartial: 0.625, cosMatch: 0.66 };

// Common technologies and skills: "Name|alias|alias". A term found in a requirement but in no
// evidence item is a gap, whatever the similarity says.
const DICTIONARY = `Python
Java
C++
C#|.net
Rust
Golang|go
R|r
Scala
Ruby|rails|ruby on rails
PHP
Swift|swiftui|uikit
Kotlin
Objective-C
MATLAB
SQL
TypeScript
JavaScript
HTML
CSS
Tailwind CSS|tailwind
Sass
React|react.js|reactjs
React Native
Next.js|nextjs
Angular
Vue|vue.js
Svelte
Node.js|nodejs
Express
Django
Flask
FastAPI
Spring|spring boot
GraphQL
Apollo
gRPC|protocol buffers|protobuf
REST APIs|rest api|restful
API design
Prisma
Three.js
WebGL
Storybook
Design systems|design system
Redux
AWS|amazon web services
SageMaker
Bedrock
Lambda
Azure|azure ml
Google Cloud|gcp|google cloud platform
Vertex AI
Kubernetes|k8s
Helm
Docker|containerize|containerization|containers
Terraform
Ansible
Jenkins
GitHub Actions
CI/CD|continuous integration|continuous delivery
Git|version control
Linux
MLflow
Weights & Biases|wandb
Kubeflow
Airflow
Dagster
Prefect
dbt
Snowflake
BigQuery
Redshift
Databricks
Spark|apache spark|pyspark|spark streaming
Kafka
RabbitMQ
Redis
Cassandra
Elasticsearch|opensearch
MySQL
PostgreSQL|postgres
MongoDB
NoSQL
DuckDB
Tableau
Power BI
Looker
Excel
ETL|elt
Data pipelines|data pipeline
Data quality|data validation|data cleaning|validate messy data|messy data
Data analysis|data analytics|analyze data
Data labeling|labelled data|labeled data|human-labelled|human-labeled|gold labels|ground truth|annotation
Reporting|dashboards|dashboard
Large datasets|million records|large-scale data
Batch processing
Monitoring|observability
LLM|llms|large language models|large language model
RAG|retrieval augmented generation|retrieval-augmented generation
Retrieval
Vector database|vector databases|vector db|vector store
Vector search|similarity search|semantic search
Embeddings
FAISS
ChromaDB|chroma
Pinecone
Weaviate
LangChain
LlamaIndex
Llama|llama 3
Qwen
Open-source models|open-source llms|open-weight models|open source models|open-source llm
Hugging Face|huggingface
Prompt engineering|prompting
Guardrails
Grounding
Hallucination|hallucinations
LLM-as-judge
Retrieval metrics|mrr|hit@k
Evaluation|evaluations|evals|evaluate|model evaluation|evaluation sets|evaluation set
Precision and recall|precision|f1
Statistics|statistical|confidence intervals
AI safety
AI agents|agents|agentic|voice agents
AI coding tools|claude code|copilot|cursor
Chatbot|chatbots
NLP|natural language processing
Speech|speech-to-text|text-to-speech|asr
Fine-tuning|fine-tune|finetuning|lora
Reinforcement learning|rlhf
Distributed training|multi-node
CUDA
JAX
TensorFlow|keras
PyTorch
scikit-learn|sklearn
XGBoost
Machine learning|ml
Deep learning
AI systems|ai engineer|generative ai|genai
Computer vision|vision models
Object detection
Segmentation|image segmentation
Pose estimation
OpenCV|image processing
Open3D
RetinaNet
ResNet
YOLO
SLAM
3D|3d reconstruction|point cloud|pointcloud
ROS
Jetson|nvidia jetson
Edge computing|edge devices|edge device|edge deployment
Embedded|embedded hardware|embedded systems
Real-time|realtime
Robotics
TorchServe
Model serving|serving tools|model serving tools
Model selection
Inference optimization
Self-hosted inference|self-hosted gpu inference|own gpus|on-prem inference|self-hosted
GPU|gpus
Deployment|deploy|deploying|model deployment
Production
MLOps
DevOps
Infrastructure as code
Testing|unit tests|integration tests|unit and integration tests
Accessibility|wcag
Performance
Latency
Tradeoffs|trade-offs
Frontend|front-end|user interfaces|user interface
UI components
Backend|back-end
Full stack|full-stack
Web design|website design|design websites
Visual design
UI design|interface design
Framer
Web development|web apps|web applications
Mobile|mobile apps
iOS
Android
App Store
Healthcare
Banking
System design
Code review
Information extraction|extract structured information|structured extraction
Document processing|document collections|document intelligence
Classification
End to end|end-to-end|prototype to production
Stakeholders
Ambiguity|ambiguous problems
Ownership
Process improvement
Publications|published research|publication
Computer Science
Degree
Bachelor's degree|bachelor's|bachelors|bachelor of science
Master's degree|master's|masters degree|master of science
PhD|ph.d|doctorate
NeurIPS|icml|cvpr
Collaboration
Mentoring|mentor
People management|manage a team|team lead
A/B testing|a/b tests|a/b test`;

// Ideas rather than named tools. Any other term is a named technology or credential: if a
// requirement names some and the resume has none of them, the row can never be a "match".
const CONCEPTS = new Set(
  "web design|visual design|ui design|api design|rest apis|design systems|ci/cd|etl|data pipelines|data quality|data analysis|data labeling|reporting|large datasets|batch processing|monitoring|llm|rag|retrieval|vector database|vector search|embeddings|open-source models|prompt engineering|guardrails|grounding|hallucination|retrieval metrics|evaluation|precision and recall|statistics|ai safety|ai agents|ai coding tools|chatbot|nlp|machine learning|deep learning|ai systems|computer vision|object detection|segmentation|pose estimation|slam|3d|edge computing|embedded|real-time|robotics|model serving|model selection|inference optimization|self-hosted inference|gpu|deployment|production|mlops|devops|testing|accessibility|performance|latency|tradeoffs|frontend|ui components|backend|full stack|web development|mobile|healthcare|banking|system design|code review|information extraction|document processing|classification|end to end|stakeholders|ambiguity|ownership|process improvement|publications|computer science|degree|collaboration|mentoring|people management|a/b testing|distributed training|infrastructure as code|nosql".split("|")
);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const TERMS = DICTIONARY.split("\n").map((row) => {
  const names = row.split("|");
  const name = names[0];
  return { name, key: name.toLowerCase(), aliases: names.map((a) => a.toLowerCase()) };
});
const ALIASES = TERMS.flatMap((t) => t.aliases.map((a) => ({ a, t }))).sort((x, y) => y.a.length - x.a.length);
const KEY_OF = new Map(ALIASES.map(({ a, t }) => [a, t.key]));

// Longest alias first; matched text is blanked so "React Native" does not also count as "React".
export const findTerms = (text) => {
  let rest = ` ${text.toLowerCase().replace(/’/g, "'")} `;
  const found = new Map();
  for (const { a, t } of ALIASES) {
    let re;
    // "go" and "r" are ordinary words or letters: only count them when written as languages.
    if (a === "go") re = /\b(?:in|with|writing|using|of) go\b|\bgo (?:services|developer|engineer|programming)\b|\bgo,/g;
    else if (a === "r") re = /\b(?:in|with|using|of) r\b(?![&'-])|\br (?:programming|language)\b|, r,| r or python|python or r\b/g;
    else re = new RegExp(`(?<![a-z0-9+#])${esc(a)}(?![a-z0-9+#])`, "g");
    const hit = rest.search(re);
    if (hit < 0) continue;
    if (!found.has(t.key)) found.set(t.key, { ...t, at: hit });
    rest = rest.replace(re, (m) => " ".repeat(m.length));
  }
  return [...found.values()].sort((x, y) => x.at - y.at);
};

/* ---------- splitting a job description into requirement lines ---------- */

const BULLET = /^\s*(?:[-*•·◦▪‣–—]|\d{1,2}[.)])\s+/;
const SKIP_HEAD = /benefit|perks|what we offer|we offer|compensation|salary|pay (range|transparency)|about (us|the company|the team)|who we are|our (mission|story|values|culture|company)|equal (opportunity|employment)|eeo|how to apply|why (join|work)|privacy|accommodation/i;
const KEEP_HEAD = /requirement|qualification|responsibilit|what you('| wi)?ll (do|bring|need|work)|what you (do|bring|need|will)|what we('re| are) looking|you (have|are|might|will)|about you|the role|your role|skills|must.have|nice.to.have|preferred|bonus|in this role|duties|experience|about the (job|role|position)/i;
const BOILERPLATE = /equal (opportunity|employment)|without regard to|race, colou?r|gender identity|protected veteran|reasonable accommodation|e-verify|401\s?\(?k|\bpto\b|paid time off|paid holidays|(health|dental|vision) (insurance|coverage|plan)|medical, dental|parental leave|salary|base pay|compensation|\$\s?\d|stock options|equity package|privacy (policy|notice)|background check|apply (now|today|online)/i;
const REQUIREMENT_CUE = /experience|proficien|knowledge|familiar|ability|degree|years|required|must|should|you('| wi)ll|you (have|are|can)|we('re| are) looking|skills?|expertise|understanding|background in|comfortable|^(build|design|develop|own|ship|write|deploy|maintain|create|lead|work|collaborate|implement)\b/i;

export const splitRequirements = (jd, max = 40) => {
  const out = [];
  let section = "none"; // none | keep | skip
  const rows = jd.replace(/\r/g, "").split("\n");
  const structured = rows.some((r) => BULLET.test(r));
  for (const row of rows) {
    const bullet = BULLET.test(row);
    let line = row.replace(BULLET, "").replace(/[*_#]+/g, "").trim();
    if (!line) continue;
    const words = line.split(/\s+/).length;
    if (!bullet && words <= 9 && !/[.!?;]$/.test(line) && (SKIP_HEAD.test(line) || KEEP_HEAD.test(line) || /:$/.test(line))) {
      if (SKIP_HEAD.test(line)) section = "skip";
      else if (KEEP_HEAD.test(line)) section = "keep";
      // "Requirements: Python, SQL" on one line is content, a bare heading is not
      if (!/:\s*\S/.test(line)) continue;
    }
    if (section === "skip") continue;
    const parts = bullet ? [line] : line.split(/(?<!e\.g|i\.e)(?<=[.!?;])\s+(?=[A-Z0-9])/);
    for (let part of parts) {
      part = part.replace(/[.;]+$/, "").trim();
      if (part.length < 8 && !findTerms(part).length) continue;
      if (BOILERPLATE.test(part)) continue;
      const cue = REQUIREMENT_CUE.test(part) || findTerms(part).length > 0 || ASK.some((a) => a[1].test(part));
      // Outside a bulleted list or a requirement heading, keep only sentences that read like requirements
      if (!bullet && !(section === "keep" && !structured) && !cue) continue;
      if (part.length > 300) part = `${part.slice(0, 297)}...`;
      if (!out.includes(part)) out.push(part);
    }
  }
  return out.slice(0, max);
};

/* ---------- judging ---------- */

const ASK = [
  ["auth", /work authori[sz]|authori[sz]ed to work|right to work|visa|sponsorship|citizen|green card|permanent resident/i],
  ["clearance", /clearance/i],
  ["location", /relocat|on-?site|in[- ]office|hybrid|\bremote\b|based in|days (a|per) week|days in (our|the)|time ?zone/i],
  ["travel", /\btravel/i],
  ["hours", /on-?call|weekends?|night shift/i],
  ["design", /figma|ux design|ui\/ux|ux\/ui|graphic design|product design|interaction design|typography/i],
];
const SOFT = /communicat|team ?player|interpersonal|curio|passion|attitude|self[- ]?starter|detail[- ]oriented|attention to detail|fast[- ]paced|organi[sz]ed|motivat|adaptab|proactive|problem[- ]solving|critical thinking|time management|eager|empathy|humble/i;

const ANY_OF = /\bor\b|such as|e\.g\.|\blike\b|one of|similar|\//i;
const STOP = new Set("a an and are as at be by for from in into is of on or our that the their this to we with you your will experience strong skills ability knowledge work working using use including plus".split(" "));
const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
const tokens = (s) => new Set((s.toLowerCase().match(/[a-z0-9+#]+/g) ?? []).filter((w) => w.length > 1 && !STOP.has(w)).map(stem));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const RANK = { gap: 0, partial: 1, match: 2 };
const lower = (a, b) => (RANK[a] <= RANK[b] ? a : b);

const yearsNeeded = (text) => {
  const m = text.match(/(\d{1,2})\s*(?:\+|(?:-|–|to)\s*\d{1,2})?\s*\+?\s*(?:years?|yrs?)\b/i);
  return m ? Number(m[1]) : null;
};

// Returns one row per line: {text, status: match|partial|gap|ask, ids, missing, listedOnly, years, ask}
// vecs ({lines, corpus}, normalised) is optional; without it the result is lexical only.
export const analyze = (lines, corpus, vecs = null, t = THRESHOLDS) => {
  const items = corpus.map((c) => ({ ...c, keys: new Set(c.skills.map((s) => KEY_OF.get(s) ?? s)), words: tokens(c.text) }));
  return lines.map((text, li) => {
    const terms = findTerms(text);
    const years = yearsNeeded(text);
    const ask = ASK.find((a) => a[1].test(text))?.[0];
    // Location words can sit beside a real technical requirement ("remote sensing"), so terms win there
    if (ask && (ask === "auth" || ask === "clearance" || ask === "design" || !terms.length))
      return { text, status: "ask", ask, ids: [], missing: [] };
    if (!terms.length && years === null && SOFT.test(text)) return { text, status: "ask", ask: "soft", ids: [], missing: [] };

    const words = tokens(text);
    const near = items.map((c, ci) => {
      const overlap = words.size ? [...words].filter((w) => c.words.has(w)).length / words.size : 0;
      return { c, overlap, cos: vecs ? dot(vecs.lines[li], vecs.corpus[ci]) : 0, hits: terms.filter((x) => c.keys.has(x.key)).length };
    });
    const best = (list) =>
      list.sort((a, b) => (a.c.listed ? 1 : 0) - (b.c.listed ? 1 : 0) || b.hits - a.hits || b.cos - a.cos || b.overlap - a.overlap);

    let status;
    let ids = [];
    const strong = [];
    const listedOnly = [];
    const missing = [];
    if (terms.length) {
      for (const term of terms) {
        const with_ = near.filter((n) => n.c.keys.has(term.key));
        if (!with_.length) missing.push(term.name);
        else if (with_.every((n) => n.c.listed)) listedOnly.push(term.name);
        else strong.push(term.name);
      }
      if (ANY_OF.test(text) && terms.length > 1) status = strong.length ? "match" : listedOnly.length ? "partial" : "gap";
      else if (strong.length === terms.length) status = "match";
      else status = strong.length || listedOnly.length ? "partial" : "gap";
      const tools = terms.filter((x) => !CONCEPTS.has(x.key)).map((x) => x.name);
      if (tools.length && tools.every((x) => missing.includes(x))) status = lower(status, "partial");
      ids = best(near.filter((n) => n.hits)).slice(0, 2).map((n) => n.c.id);
    } else if (years !== null) {
      status = "match";
      ids = ["title"];
    } else {
      // No known term: fall back to word overlap, or to meaning once the model has run.
      // Listed-only lines say almost nothing, so they are left out here.
      const proof = near.filter((n) => !n.c.listed);
      const value = (n) => (vecs ? n.cos : n.overlap);
      proof.sort((a, b) => value(b) - value(a));
      const top = value(proof[0]);
      status = top >= (vecs ? t.cosMatch : t.lexMatch) ? "match" : top >= (vecs ? t.cosPartial : t.lexPartial) ? "partial" : "gap";
      if (status !== "gap") ids = proof.slice(0, 2).map((n) => n.c.id);
    }

    if (years !== null && years > RESUME_YEARS) status = lower(status, years >= 5 ? "gap" : "partial");
    if (status === "gap") ids = [];
    return { text, status, ids, missing, listedOnly, years, byMeaning: Boolean(vecs) && !terms.length && years === null, wordsOnly: !vecs && !terms.length && years === null };
  });
};
