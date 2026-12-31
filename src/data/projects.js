// tags drive the All / AI / Design filter. metrics are keys of evidence.js.
// image: a file in public/media.
const projects = [
  {
    slug: "brilliant-builders",
    title: "Brilliant Builders",
    role: "AI developer and web designer, Angstrom",
    tags: ["ai", "design"],
    summary:
      "A smart helmet and AI engine that reads the contract, scans the room in 3D, and lists the doors, windows, AC vents and other fixtures it finds for inspection. I built the AI pipeline and designed and coded the website.",
    metrics: ["reviewTime", "rfps", "wins", "classes", "map", "slam"],
    image: { src: "/media/bb-photo-helmet-closeup.webp", w: 1042, h: 582, alt: "A person in a safety vest and a hard hat with a mounted sensor, using a tablet in a stairwell" },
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
    image: { src: "/media/ang-hero-site.webp", w: 1600, h: 1000, alt: "Home page of the Angstrom Design + Build website" },
    link: "https://www.angstromdesignbuild.com",
    linkLabel: "Visit angstromdesignbuild.com",
  },
  {
    slug: "hr-chatbot",
    title: "HR Chatbot",
    role: "Machine learning engineer, University of Illinois Springfield",
    tags: ["ai"],
    summary:
      "I built a chatbot that answers HR questions from university web pages and PDFs, using LangChain, ChromaDB and Llama 3.",
    metrics: ["hrQueries"],
    link: "https://github.com/disha295/AI-Chatbot-For-HR",
    linkLabel: "View the code",
    image: { src: "/media/chatbot.webp", w: 1400, h: 792, alt: "The chatbot screen: a question box, with a sidebar for website links and PDF uploads" },
  },
  {
    slug: "hearttrend",
    title: "HeartTrend",
    role: "Personal project",
    tags: ["ai"],
    summary:
      "I turned years of Apple Health data into dashboards that flag unusual days and write a short weekly nudge.",
    metrics: [],
    link: "https://disha295.github.io/",
    linkLabel: "Open the dashboard",
    image: { src: "/media/heart-overview.webp", w: 1400, h: 1118, alt: "HeartTrend cardiovascular dashboard with a metric summary table and two anomaly charts" },
  },
  {
    slug: "recommendation-system",
    title: "Recommendation System",
    role: "Personal project",
    tags: ["ai"],
    summary:
      "I built a product recommender: FAISS finds the matches, Llama 3 writes the pitch, FastAPI and React serve it.",
    metrics: [],
    link: "https://github.com/disha295/Recommendation_system",
    linkLabel: "View the code",
    image: { src: "/media/reco-results.webp", w: 1400, h: 780, alt: "Recommendation results: product cards for two teas with ingredients and benefits" },
  },
];

export default projects;
