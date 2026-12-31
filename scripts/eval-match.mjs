// Labelled test for /match. Labels were written by an AI from the resume, before the matcher was run,
// and have not been reviewed by a person. M = match, P = partial, G = gap, A = ask.
// JDs 1-8 are dev (thresholds tuned on these only), 9-12 are held out.
// The paraphrase lines in dev (no technology named) were added after the first dev run,
// because that run had none, so it could not tell lexical and embeddings apart.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { env, pipeline } from "@huggingface/transformers";
import corpus from "../src/data/corpus.js";
import { splitRequirements, analyze, THRESHOLDS, EMBED_MODEL } from "../src/match/engine.js";

const jd = (name, sections) => {
  const labels = [];
  const text = sections
    .map(([head, lines]) =>
      [head, ...lines.map((l) => (Array.isArray(l) ? (labels.push(l), `- ${l[1]}`) : l))].join("\n")
    )
    .join("\n\n");
  return { name, text, labels };
};

const JDS = [
  jd("AI engineer, LLM apps", [
    ["About us", ["We are a small team that loves building things. Founded in 2019."]],
    ["What you'll do", [
      ["M", "Build and ship RAG pipelines over large document collections"],
      ["M", "Create evaluation sets and measure precision and recall of LLM outputs"],
      ["M", "Add guardrails to reduce hallucinations in user-facing answers"],
      ["G", "Fine-tune open-weight models with LoRA"],
    ]],
    ["Requirements", [
      ["M", "2+ years of experience building AI systems"],
      ["M", "Strong Python skills"],
      ["M", "Experience with LangChain or LlamaIndex"],
      ["M", "Familiarity with vector databases such as Pinecone, Weaviate or ChromaDB"],
      ["G", "Experience with AWS"],
      ["A", "Excellent written and verbal communication"],
      ["M", "Get language models to answer only from the source material provided"],
      ["G", "Negotiate contracts with suppliers and manage budgets"],
    ]],
    ["Benefits", ["- Unlimited PTO", "- 401(k) match"]],
  ]),
  jd("Machine learning engineer", [
    ["Responsibilities", [
      ["M", "Select, train and evaluate deep learning models for object detection"],
      ["M", "Deploy models to production with TorchServe or similar serving tools"],
      ["G", "Run distributed training across multi-node GPU clusters"],
      ["P", "Use scikit-learn for classical modeling baselines"],
    ]],
    ["Qualifications", [
      ["M", "Master's degree in Computer Science or a related field"],
      ["P", "Proficiency in PyTorch and TensorFlow"],
      ["G", "5+ years of industry machine learning experience"],
      ["P", "Experience with Hugging Face"],
      ["G", "Hands-on experience with Kubernetes"],
      ["A", "Must be authorized to work in the United States"],
      ["M", "Teach a camera to recognise hazards on a job site"],
      ["G", "Design printed circuit boards and high-voltage power electronics"],
    ]],
  ]),
  jd("Data engineer", [
    ["The role", [
      ["M", "Build and monitor ETL pipelines in Python and SQL"],
      ["M", "Own data quality checks and automated validation"],
      ["P", "Orchestrate workflows with Airflow"],
      ["G", "Model data in Snowflake with dbt"],
      ["G", "Build streaming pipelines with Kafka and Spark Streaming"],
    ]],
    ["You have", [
      ["M", "Experience with PostgreSQL or MySQL"],
      ["P", "3+ years of data engineering experience"],
      ["M", "Comfort working with datasets of more than a million records"],
      ["G", "Experience with Terraform"],
      ["A", "Willingness to travel up to 20% of the time"],
      ["M", "Replace slow manual paper processes with software people use in the field"],
    ]],
  ]),
  jd("Computer vision engineer", [
    ["What you'll work on", [
      ["M", "Object detection models for industrial sites"],
      ["M", "Real-time SLAM on embedded hardware"],
      ["M", "3D reconstruction from camera data"],
      ["P", "Image processing with OpenCV"],
      ["G", "Image segmentation and pose estimation"],
    ]],
    ["Requirements", [
      ["M", "Experience running vision models on NVIDIA Jetson or other edge devices"],
      ["G", "Strong C++ skills"],
      ["G", "Experience with ROS"],
      ["M", "Bachelor's degree in computer science or engineering"],
      ["M", "Published research in computer vision"],
      ["A", "This role is on-site in Austin five days a week"],
      ["G", "Prepare monthly financial statements and tax filings"],
    ]],
  ]),
  jd("Frontend developer", [
    ["Responsibilities", [
      ["M", "Build user interfaces in React"],
      ["M", "Improve frontend performance"],
      ["P", "Write TypeScript across the codebase"],
      ["G", "Build GraphQL clients with Apollo"],
      ["G", "Ensure accessibility to WCAG 2.1 AA"],
    ]],
    ["Requirements", [
      ["M", "Experience with Next.js"],
      ["M", "Write unit and integration tests"],
      ["G", "Experience with Vue or Svelte"],
      ["G", "7+ years of frontend development experience"],
      ["P", "Use Git for version control"],
      ["A", "A positive, curious attitude"],
      ["M", "Make slow services respond faster under heavy traffic"],
    ]],
  ]),
  jd("MLOps engineer", [
    ["What you will do", [
      ["M", "Build CI/CD pipelines for model deployment"],
      ["M", "Containerize services with Docker"],
      ["M", "Operate self-hosted GPU inference"],
      ["G", "Manage Kubernetes clusters with Helm"],
      ["G", "Track experiments with MLflow or Weights & Biases"],
    ]],
    ["Requirements", [
      ["G", "Experience with AWS SageMaker, Azure ML or Vertex AI"],
      ["M", "Monitor data pipelines in production"],
      ["G", "Infrastructure as code using Terraform"],
      ["P", "Experience with Airflow or Kubeflow"],
      ["P", "3-5 years in DevOps or MLOps"],
      ["A", "Participate in an on-call rotation"],
      ["M", "Turn piles of long contracts into answers people can trust"],
      ["G", "Run paid social campaigns and grow our audience"],
    ]],
  ]),
  jd("Backend engineer, poor fit", [
    ["Requirements", [
      ["G", "5+ years writing Go services"],
      ["G", "Deep knowledge of gRPC and protocol buffers"],
      ["G", "Experience operating Cassandra at scale"],
      ["M", "Design REST APIs"],
      ["G", "Experience with Redis and RabbitMQ"],
      ["G", "Proficiency in Java or Scala"],
      ["G", "Mentor and manage a team of engineers"],
      ["A", "Active security clearance"],
      ["G", "Administer patient care and keep clinical charts"],
    ]],
  ]),
  jd("Data analyst", [
    ["Responsibilities", [
      ["M", "Write SQL to answer business questions"],
      ["M", "Deliver faster reporting to executives"],
      ["G", "Build dashboards in Tableau or Power BI"],
      ["G", "Design A/B tests with product managers"],
      ["M", "Clean and validate messy data"],
    ]],
    ["Qualifications", [
      ["M", "Bachelor's degree"],
      ["M", "1+ years of data analysis experience"],
      ["G", "Advanced Excel skills"],
      ["G", "Experience with R"],
      ["M", "Healthcare data experience"],
      ["M", "Check whether a change really made the system better before shipping it"],
      ["G", "Lead a sales organisation to hit quarterly revenue targets"],
    ]],
  ]),
  // ---- held out ----
  jd("Applied AI engineer", [
    ["About the company", ["Our mission is to make paperwork disappear."]],
    ["In this role you will", [
      ["M", "Design retrieval augmented generation features from prototype to production"],
      ["M", "Extract structured information from long documents using LLMs"],
      ["P", "Set up LLM-as-judge scoring for automated quality checks"],
      ["G", "Build voice agents with speech-to-text"],
      ["M", "Weigh cost, latency and accuracy when picking models"],
    ]],
    ["What we're looking for", [
      ["M", "Experience serving open-source LLMs on your own GPUs"],
      ["P", "Backend development in FastAPI"],
      ["G", "Experience with Google Cloud Platform"],
      ["M", "Prompt engineering experience"],
      ["P", "4+ years of software engineering experience"],
      ["A", "We can only hire candidates who do not require visa sponsorship"],
    ]],
    ["Compensation", ["The salary range for this role is $120,000 to $150,000."]],
  ]),
  jd("Design engineer", [
    ["What you'll do", [
      ["M", "Ship production web apps with Next.js and React"],
      ["A", "Own the visual design of our product in Figma"],
      ["G", "Create motion and WebGL effects with Three.js"],
      ["M", "Work closely with stakeholders to scope ambiguous problems"],
    ]],
    ["Requirements", [
      ["M", "Strong JavaScript skills"],
      ["G", "Experience with Tailwind CSS"],
      ["G", "Experience with Storybook and design systems"],
      ["M", "Build mobile apps with React Native"],
      ["A", "A portfolio of UX design work"],
    ]],
  ]),
  jd("Research engineer, ML", [
    ["Responsibilities", [
      ["M", "Design rigorous evaluations with human-labelled ground truth"],
      ["M", "Apply statistical methods to quantify uncertainty in model results"],
      ["G", "Implement reinforcement learning from human feedback"],
      ["G", "Write custom CUDA kernels"],
    ]],
    ["Qualifications", [
      ["G", "PhD in machine learning"],
      ["P", "Publications at NeurIPS, ICML or CVPR"],
      ["M", "Fluency in Python"],
      ["G", "Experience with JAX"],
      ["M", "Experience with open-weight models such as Llama or Qwen"],
    ]],
  ]),
  jd("iOS developer, poor fit", [
    ["Requirements", [
      ["G", "3+ years building native iOS apps in Swift"],
      ["G", "Experience with SwiftUI and UIKit"],
      ["G", "Ship apps to the App Store"],
      ["M", "Integrate REST APIs"],
      ["P", "Comfortable with Git"],
      ["G", "Knowledge of Objective-C"],
      ["A", "Hybrid schedule, three days in our Boston office"],
    ]],
  ]),
];
const DEV = JDS.slice(0, 8);
const HELD = JDS.slice(8);
const NAME = { M: "match", P: "partial", G: "gap", A: "ask" };

const root = fileURLToPath(new URL("..", import.meta.url));
env.allowRemoteModels = false;
env.localModelPath = `${root}public/models/`;
const extractor = await pipeline("feature-extraction", EMBED_MODEL, { dtype: "q8" });
const embed = async (texts) => (await extractor(texts, { pooling: "cls", normalize: true })).tolist();
const corpusVecs = await embed(corpus.map((c) => c.text));

let splitMissed = 0;
let splitExtra = 0;
for (const j of JDS) {
  j.lines = splitRequirements(j.text);
  const wanted = new Set(j.labels.map((l) => l[1]));
  splitExtra += j.lines.filter((l) => !wanted.has(l)).length;
  splitMissed += j.labels.filter((l) => !j.lines.includes(l[1])).length;
  j.vecs = await embed(j.lines);
}

const score = (set, useEmbed, t = THRESHOLDS, errors) => {
  let n = 0, right = 0, tp = 0, fp = 0, fn = 0;
  for (const j of set) {
    const rows = analyze(j.lines, corpus, useEmbed ? { lines: j.vecs, corpus: corpusVecs } : null, t);
    for (const [code, text] of j.labels) {
      const want = NAME[code];
      const got = rows.find((r) => r.text === text)?.status ?? "missing";
      n++;
      if (got === want) right++;
      else errors?.push(`${j.name} | want ${want} got ${got} | ${text}`);
      if (got === "match" && want === "match") tp++;
      else if (got === "match") fp++;
      else if (want === "match") fn++;
    }
  }
  const r = (a, b) => (b ? Math.round((a / b) * 1000) / 1000 : 0);
  return { lines: n, accuracy: r(right, n), matchPrecision: r(tp, tp + fp), matchRecall: r(tp, tp + fn) };
};

if (process.argv.includes("--tune")) {
  // dev only: grid over the four thresholds
  const steps = (a, b, s) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(3));
  for (const useEmbed of [false, true]) {
    const grid = [];
    for (const lexPartial of steps(0.15, 0.6, 0.05))
      for (const lexMatch of steps(0.3, 0.95, 0.05))
        for (const cosPartial of useEmbed ? steps(0.6, 0.8, 0.02) : [1])
          for (const cosMatch of useEmbed ? steps(0.68, 0.9, 0.02) : [1]) {
            if (lexMatch <= lexPartial || (useEmbed && cosMatch <= cosPartial)) continue;
            const t = { lexPartial, lexMatch, cosPartial, cosMatch };
            grid.push({ ...score(DEV, useEmbed, t), t });
          }
    const best = Math.max(...grid.map((g) => g.accuracy));
    const top = grid.filter((g) => g.accuracy === best);
    console.log(useEmbed ? "embed" : "lexical", best, top.length, "ties; middle:", JSON.stringify(top[top.length >> 1]));
  }
}

const errors = [];
const result = {
  note: "Labels written by an AI from the resume before running; not reviewed by a person. The same AI wrote the matcher.",
  model: `${EMBED_MODEL} (q8)`,
  thresholds: THRESHOLDS,
  jds: { dev: DEV.length, heldOut: HELD.length },
  dev: { lexical: score(DEV, false), embeddings: score(DEV, true, THRESHOLDS, process.argv.includes("--errors") ? errors : undefined) },
  heldOut: { lexical: score(HELD, false), embeddings: score(HELD, true) },
  splitter: { missed: splitMissed, extra: splitExtra },
};
// Embeddings gain about a point on dev for a 50 MB download, so the page starts with word matching
// and offers the model as an optional second pass.
result.shipped = "lexical";
if (errors.length) console.log(errors.join("\n"));
console.log(JSON.stringify(result, null, 1));
writeFileSync(`${root}src/match/eval-results.json`, JSON.stringify(result, null, 2) + "\n");
