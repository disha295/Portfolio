// tags drive the All / AI / Design filter. metrics are keys of evidence.js.
// image and gallery: files in public/media. does / built / improve drive the short case studies.
const projects = [
  {
    slug: "brilliant-builders",
    title: "Brilliant Builders",
    role: "AI developer and web designer, Angstrom",
    tags: ["ai", "design"],
    summary:
      "A smart helmet and AI engine that reads the contract, scans the site in 3D, and checks what was built against what was asked for. I built the AI pipeline and designed and coded the website.",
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
      "A retrieval chatbot that answers HR questions from university FAQ and web content, built with LangChain, ChromaDB and Llama 3.",
    metrics: ["hrQueries"],
    link: "https://github.com/disha295/AI-Chatbot-For-HR",
    linkLabel: "View the code",
    image: { src: "/media/chatbot.webp", w: 1400, h: 792, alt: "The chatbot screen: a question box, with a sidebar for website links and PDF uploads" },
    does: [
      "Answers questions from the university HR web page, which it loads on start.",
      "Takes more website links and PDF files from a sidebar and rebuilds its index from them.",
      "Shows the conversation and passes the chat history to the model with each question.",
    ],
    built: [
      ["Interface", "Streamlit"],
      ["Loading", "LangChain WebBaseLoader for web pages, PyPDF2 for PDFs"],
      ["Chunking", "Recursive character splitting: 1,000 characters for web pages, 10,000 for PDFs"],
      ["Retrieval", "Chroma vector store with mxbai-embed-large embeddings"],
      ["Answering", "Llama 3 running locally through Ollama, told to answer from the retrieved context"],
    ],
    improve: [
      "Use the history-aware retriever. The code defines one but the answer path skips it, so follow-up questions are searched as typed.",
      "Show which page or PDF each answer came from.",
      "Save the index to disk so it is not rebuilt for every new session.",
      "Put an evaluation script in the repository, next to the code it tests.",
    ],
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
    image: { src: "/media/heart-overview.webp", w: 1400, h: 1118, alt: "HeartTrend cardiovascular dashboard with a metric summary table and two anomaly charts" },
    gallery: [
      { src: "/media/heart-dashboard.webp", alt: "Dashboard of body weight, fluid intake and heart rate anomalies" },
      { src: "/media/heart-sleep.webp", alt: "Sleep, activity and lifestyle dashboard with written notes and charts" },
      { src: "/media/heart-nudges.webp", alt: "List of weekly written nudges, each under the trend that prompted it" },
    ],
    does: [
      "Charts cardiovascular metrics such as VO2 max, heart rate variability, resting heart rate and heart rate recovery.",
      "Flags unusual readings when a z-score crosses a threshold.",
      "Covers sleep, activity, noise exposure and daylight in a second set of views.",
      "Writes a short weekly nudge for the trend that changed.",
    ],
    built: [
      ["Data", "Apple Health export, several years of it"],
      ["Dashboards", "Tableau, shown inside a web page"],
      ["Anomalies", "Z-scores with upper and lower thresholds for each metric"],
      ["Nudges", "Generated weekly by a large language model"],
    ],
    improve: [
      "Check each nudge against the direction of its trend. Some read a below-average noise score as too much noise.",
      "Give the chart sheets real names in place of Sheet 1 and Sheet 2.",
      "Evaluate the nudges before trusting them: is each one correct, specific and safe to follow?",
    ],
  },
  {
    slug: "recommendation-system",
    title: "Recommendation System",
    role: "Personal project",
    tags: ["ai"],
    summary:
      "A product recommender that pairs FAISS retrieval with Llama 3, behind a FastAPI backend and React front end.",
    metrics: [],
    link: "https://github.com/disha295/Recommendation_system",
    linkLabel: "View the code",
    image: { src: "/media/reco-results.webp", w: 1400, h: 780, alt: "Recommendation results: product cards for two teas with ingredients and benefits" },
    gallery: [{ src: "/media/reco-search.webp", alt: "Search screen asking What can I help you with, with two example queries" }],
    does: [
      "Takes a plain request, such as a tea for relaxation, and finds the closest products in a small catalog.",
      "Narrows them by category, or by effects related to the request.",
      "Writes a one-sentence recommendation for each product.",
      "Orders the results by units sold.",
    ],
    built: [
      ["Embeddings", "all-MiniLM-L6-v2 from sentence-transformers"],
      ["Retrieval", "FAISS flat index over product name, description, effects and ingredients"],
      ["Writing", "Llama 3 through the Ollama API"],
      ["Backend", "FastAPI, with products, ingredients and sales in JSON files"],
      ["Front end", "React"],
    ],
    improve: [
      "Add an evaluation set. Nothing in the code measures whether the recommendations are good.",
      "Blend relevance with sales. Sorting by units sold throws away the similarity order.",
      "Generate the sentences in parallel or cache them. They are written one at a time on every search.",
      "Show a real error state. A failed generation currently appears as the product description.",
    ],
  },
];

export default projects;
