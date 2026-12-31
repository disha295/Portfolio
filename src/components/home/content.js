import { chat, ecg, retrieve } from "../../data/snippets";

const shot = (file, w, h, alt) => ({ src: `/media/${file}.webp`, w, h, alt });

// The five projects in the homepage sentence: peek = hover preview, strip = the opened drag strip.
const rfp = shot("site-bb-rfp", 1600, 1000, "Brilliant Builders website: the contract broken down beside a sample RFP panel");
const report = shot("site-bb-report", 1600, 1000, "Brilliant Builders website: a report on a tablet in the room");
const angHero = shot("ang-hero-site", 1600, 1000, "Angstrom home page: Building a stronger future");
const angArc = shot("site-ang-arc", 1600, 1000, "Angstrom website: townhouse renderings on a curved arc");
const chatbot = shot("chatbot", 1400, 792, "Chatbot screen with a question box and a sidebar for website links and PDF uploads");
const overview = shot("heart-overview", 1400, 1118, "HeartTrend cardiovascular dashboard with a metric table and anomaly charts");
const dashboard = shot("heart-dashboard", 1400, 1057, "Dashboard of sleep, activity and lifestyle charts with notes");
const search = shot("reco-search", 1400, 1115, "Search screen asking What can I help you with");
const results = shot("reco-results", 1400, 780, "Two recommended teas with ingredients and benefits");

export const projects = {
  "brilliant-builders": {
    name: "Brilliant Builders",
    peek: [rfp, report],
    strip: [
      rfp,
      report,
      shot("site-bb-verify", 1600, 1000, "Brilliant Builders website: a table comparing contract and scan counts for doors, windows and more"),
      shot("still-room", 1920, 1080, "A person in a helmet and safety vest scanning a room with a window"),
    ],
    text: "A smart helmet reads the RFP, scans the room, and finds doors, windows and AC vents for an inspection list. I built the AI pipeline and designed and coded the website, and the pipeline cut RFP review time by ~85%.",
    link: ["Visit brilliantbuilder.io", "https://brilliantbuilder.io"],
  },
  angstrom: {
    name: "Angstrom Design + Build",
    peek: [angHero, angArc],
    strip: [
      angHero,
      angArc,
      shot("site-angp-grid", 1600, 1000, "Angstrom website: project list with photos and copper titles"),
      shot("site-angs-process", 1600, 1000, "Angstrom website: the approach and process steps with drawings"),
    ],
    text: "I designed the website for this Chicago design and construction company in Framer. Behind it, I'm building procurement research over 1.3M records.",
    link: ["Visit angstromdesignbuild.com", "https://www.angstromdesignbuild.com"],
  },
  "hr-chatbot": {
    name: "HR Chatbot",
    peek: [chatbot],
    strip: [chatbot, chat],
    text: "I built a chatbot that answers HR questions from university web pages and PDFs, using LangChain, ChromaDB and Llama 3. It was built to take on 150+ HR queries a month that were handled by hand.",
    link: ["View the code on GitHub", "https://github.com/disha295/AI-Chatbot-For-HR"],
  },
  hearttrend: {
    name: "HeartTrend",
    peek: [overview, dashboard],
    strip: [overview, dashboard, shot("heart-nudges", 1400, 1122, "Weekly written nudges under the trend that prompted each one"), ecg],
    text: "I turned years of Apple Health data into dashboards that flag unusual days and write a short weekly nudge. The Python excerpt filters an ECG signal, finds each beat and raises a heart rate variability alert.",
    link: ["Open the dashboard", "https://disha295.github.io/"],
  },
  "recommendation-system": {
    name: "Recommendation System",
    peek: [results, search],
    strip: [search, results, retrieve],
    text: "I built a product recommender where FAISS finds the closest matches and Llama 3 writes the pitch. A FastAPI backend and a React front end serve it.",
    link: ["View the code on GitHub", "https://github.com/disha295/Recommendation_system"],
  },
};

// The sentence, one clause per project: words before the name, the slug, words after it.
export const clauses = [
  ["I designed and coded ", "brilliant-builders", ","],
  ["designed ", "angstrom", " in Framer,"],
  ["and built an ", "hr-chatbot", ","],
  ["", "hearttrend", ""],
  ["and a ", "recommendation-system", "."],
];
// Angstrom is just "Angstrom" inside the sentence
export const short = { angstrom: "Angstrom" };
