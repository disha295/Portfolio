// tags drive the All / AI / Design filter. metrics are keys of evidence.js.
const projects = [
  {
    slug: "brilliant-builders",
    title: "Brilliant Builders",
    role: "AI developer and web designer, Angstrom",
    tags: ["ai", "design"],
    summary:
      "A smart helmet and AI engine that reads the contract, scans the site in 3D, and checks what was built against what was asked for. I built the AI pipeline and designed and coded the website.",
    metrics: ["reviewTime", "rfps", "wins", "classes", "map", "slam"],
    link: "https://brilliantbuilder.io",
    linkLabel: "Visit brilliantbuilder.io",
  },
  {
    slug: "angstrom",
    title: "Angstrom Design + Build",
    role: "AI developer and web designer",
    tags: ["ai", "design"],
    summary:
      "The Framer website for a Chicago design and construction company, plus the procurement research and field tracking tools behind the scenes.",
    metrics: ["corpus", "rfi"],
    link: "https://www.angstromdesignbuild.com",
    linkLabel: "Visit angstromdesignbuild.com",
  },
  {
    slug: "hr-chatbot",
    title: "HR Chatbot",
    role: "Machine learning engineer, University of Illinois Springfield",
    tags: ["ai"],
    summary:
      "A retrieval chatbot that answers HR questions from university FAQ and web content, built with LangChain, ChromaDB and Llama 3.",
    metrics: ["hrQueries"],
    link: "https://github.com/disha295/AI-Chatbot-For-HR",
    linkLabel: "View the code",
  },
  {
    slug: "hearttrend",
    title: "HeartTrend",
    role: "Personal project",
    tags: ["ai"],
    summary:
      "A dashboard that turns long-term Apple Health data, including heart rate, HRV and ECGs, into patterns you can act on.",
    metrics: [],
    link: "https://disha295.github.io/",
    linkLabel: "Open the dashboard",
  },
  {
    slug: "recommendation-system",
    title: "Recommendation System",
    role: "Personal project",
    tags: ["ai"],
    summary:
      "A product recommender that pairs retrieval over FAISS and ChromaDB with Llama 3, behind a FastAPI backend and React front end.",
    metrics: [],
    link: "https://github.com/disha295/Recommendation_system",
    linkLabel: "View the code",
  },
];

export default projects;
