import { evidence } from "../data/evidence";

const n = (key) => evidence[key].value;
export const STEP_NAMES = ["Design", "Code", "AI model", "Result"];

// Every project is told in the same four parts, in the same order
export const projects = [
  {
    slug: "brilliant-builders",
    title: "Brilliant Builders",
    line: "A smart hard hat that reads the contract and lists what it finds on site for inspection.",
    brief: "AI pipeline, website design and code.",
    steps: [
      ["I designed the website.", "Story, layout, type and motion for brilliantbuilder.io."],
      ["I coded it, too.", "I built the site and the pipeline that turns an RFP into a clear scope."],
      ["I built the AI.", `RAG on self-hosted Llama 3 and FAISS, and model selection for ${n("classes")} construction classes with RetinaNet.`],
      [`RFP review time cut by about ${n("reviewTime").replace("~", "")}.`, `Across ${n("rfps")} RFPs.`],
    ],
    external: ["brilliantbuilder.io", "https://brilliantbuilder.io"],
    screen: ["/media/bb-hero-site.webp", 1600, 1000, "The Brilliant Builders website"],
    object: "A smart hard hat that comes apart into visor, shell, harness, compute board and camera",
    note: "Simplified model, not the real product.",
  },
  {
    slug: "angstrom",
    title: "Angstrom",
    line: "The website and the tools behind a Chicago design and construction company.",
    brief: "Website designed in Framer, plus research and field tools.",
    steps: [
      ["I designed the website in Framer.", "Home, projects, services and team pages."],
      ["I built the field tracker.", "Next.js, Node.js, React Native, Docker and PostgreSQL."],
      [`I put an LLM on ${n("corpus")} records.`, "Self-hosted Qwen2.5-32B pulls out structured fields, checked against hand-labelled examples."],
      ["RFI turnaround went from 3 to 4 days to under an hour.", ""],
    ],
    external: ["angstromdesignbuild.com", "https://www.angstromdesignbuild.com"],
    screen: ["/media/ang-hero-site.webp", 1600, 1000, "The Angstrom Design + Build website"],
    object: "A folded paper arcade that comes apart into facade, columns and a stack of record sheets",
  },
  {
    slug: "hr-chatbot",
    title: "HR Chatbot",
    line: "Answers HR questions from university web pages and PDFs.",
    brief: "Answers HR questions from university web pages and PDFs, with LangChain, ChromaDB and Llama 3.",
    steps: [
      ["One question box.", "Add a link or a PDF, then ask."],
      ["I built the pipeline.", "LangChain loads and splits the documents, ChromaDB stores them."],
      ["I tuned and tested the answers.", "Llama 3, with a labelled set scored on precision, recall and F1."],
      [`Built to take on ${n("hrQueries")} HR questions a month.`, ""],
    ],
    external: ["Code on GitHub", "https://github.com/disha295/AI-Chatbot-For-HR"],
    screen: ["/media/chatbot.webp", 1400, 792, "The HR Chatbot with its question box"],
    object: "A glass speech bubble that comes apart into its glass front, pages and retrieved strips",
  },
  {
    slug: "hearttrend",
    title: "HeartTrend",
    line: "Years of Apple Health data, made readable.",
    brief: "A dashboard for long-term Apple Health data that flags unusual days.",
    steps: [
      ["I designed the dashboards.", "Heart, sleep and activity trends in Tableau."],
      ["I wrote the signal code.", "Python that filters a heartbeat and finds each beat."],
      ["A language model writes the note.", "It turns an unusual change into a short weekly nudge."],
      ["Unusual days stand out.", ""],
    ],
    external: ["Open the dashboard", "https://disha295.github.io/"],
    screen: ["/media/heart-overview.webp", 1400, 1118, "The HeartTrend dashboard"],
    object: "A dial that comes apart into its glass face, ring and stand, and a heartbeat ribbon",
  },
  {
    slug: "recommendation-system",
    title: "Recommendation System",
    line: "Ask for a drink in plain words and get a match.",
    brief: "Finds products by meaning with FAISS and explains them in plain words.",
    steps: [
      ["I designed a simple shop front.", "Ask a question, get product cards."],
      ["I built it end to end.", "A FastAPI backend and a React front end."],
      ["It searches by meaning.", "MiniLM embeddings and FAISS find the match, Llama 3 writes the pitch."],
      ["Search by need, not by product name.", ""],
    ],
    external: ["Code on GitHub", "https://github.com/disha295/Recommendation_system"],
    screen: ["/media/reco-search.webp", 1400, 1115, "The recommendation shop front"],
    object: "Three tea tins whose labels and lids lift before one comes forward as the match",
  },
];

export const objectImage = (slug) => `/media/obj-${slug}.webp`;

const [BB, ANG, HR, HT, REC] = projects.map((p) => p.slug);
export const skills = {
  RAG: [BB, HR],
  "LLM evaluation": [HR, ANG],
  "Computer vision": [BB],
  "Model selection": [BB],
  SLAM: [BB],
  Python: [HR, HT, REC],
  SQL: [ANG],
  FastAPI: [REC],
  React: [BB, REC],
  Framer: [ANG],
  "Product design": [BB, ANG],
};
