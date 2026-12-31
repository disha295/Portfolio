import DogClip from "../components/card/DogClip";
import { evidence } from "../data/evidence";

const sections = [
  ["overview", "Overview"],
  ["training", "Training data"],
  ["evaluations", "Evaluations"],
  ["capabilities", "Capabilities"],
  ["use", "Intended use"],
  ["limitations", "Known limitations"],
  ["releases", "Release history"],
  ["citations", "Citations"],
  ["contact", "Contact"],
];

const training = [
  ["University of Illinois Springfield", "Master’s degree in Computer Science, Aug 2022 to Dec 2023"],
  ["MIT ADT University", "Bachelor’s degree in Computer Science and Engineering, Aug 2019 to May 2022"],
  ["Angstrom", "Documents, procurement records, site images and field tracking"],
  ["Innovise", "Healthcare data pipelines"],
  ["University of Illinois Springfield", "HR questions and course material"],
  ["Ness Digital Engineering", "Banking APIs and front ends"],
];

const results = [
  ["reviewTime", "Brilliant Builders document pipeline, Angstrom"],
  ["rfps", "Brilliant Builders document pipeline, Angstrom"],
  ["wins", "Brilliant Builders document pipeline, Angstrom"],
  ["corpus", "Procurement research pipeline, Angstrom"],
  ["classes", "Construction safety detection, Angstrom"],
  ["map", "Construction safety detection, Angstrom"],
  ["slam", "Wearable safety device, Angstrom"],
  ["rfi", "Field tracking software, Angstrom"],
  ["hrQueries", "HR chatbot, University of Illinois Springfield"],
];

const skills = [
  ["LLM and RAG", "Llama 3, Qwen2.5, LangChain, FAISS, ChromaDB, embeddings and similarity search, prompt engineering, grounding and guardrails, LLM-as-judge, retrieval metrics (hit@k, MRR)"],
  ["ML and AI", "PyTorch, scikit-learn, Hugging Face, model evaluation (precision, recall, F1, confusion matrix)"],
  ["Languages", "Python, SQL, TypeScript, JavaScript"],
  ["Data", "DuckDB, PostgreSQL, data preprocessing and quality checks, ETL pipeline design and monitoring, Airflow"],
  ["MLOps and infrastructure", "Docker, self-hosted GPU inference (DGX Spark), TorchServe, Jenkins CI/CD, Git"],
  ["Full stack", "Next.js, React, React Native, Node.js, FastAPI, REST APIs, Prisma, Angular"],
  ["Computer vision", "RetinaNet, ResNet-50, FPN, OpenCV, ORB-SLAM, GTSAM, Open3D, NVIDIA Jetson Nano"],
];

const uses = [
  ["AI engineering", "LLM and RAG systems, from retrieval design and evaluation to self-hosted inference."],
  ["Machine learning", "Model selection, computer vision and measuring what a change did."],
  ["Design engineering", "Designing an interface and writing the code for it."],
];

const limitations = [
  "Performance drops when a dog enters the room.",
  "Cold start is slow before coffee.",
  "Will rerun Harry Potter with no new information expected. Mountain trails can also cause downtime.",
];

const releases = [
  ["Jul 2025 to present", "AI Developer, Angstrom, Chicago", "Built a document-intelligence RAG pipeline on self-hosted Llama 3 and FAISS."],
  ["Jan 2025 to Jul 2025", "Data Analyst, Innovise Technology, remote", "Rebuilt healthcare ETL pipelines in Python and SQL with automated validation."],
  ["Feb 2024 to Jan 2025", "Machine Learning Engineer, University of Illinois Springfield", "Built an evaluation framework for an HR RAG system using precision, recall and F1."],
  ["Nov 2021 to Jun 2022", "Software Engineer Intern, Ness Digital Engineering, India", "Redesigned Node.js REST APIs to fix latency under high banking load."],
];

const papers = [
  [
    "Disha Shetiya, Pranita Davankar, Parnesh Adawadkar, Kajal Patil (Jan.–Feb. 2021).",
    "Smart Refrigerator for Fruit Classification",
    "IOSR Journal of Computer Engineering (IOSR-JCE), Volume 23, Issue 1, Ser. I, pp. 07–13.",
    "https://www.iosrjournals.org/iosr-jce/papers/Vol23-issue1/Series-1/B2301010713.pdf",
  ],
  [
    "Disha Shetiya, Pranita Davankar (Jul.–Aug. 2021).",
    "Attendance system with mask detection",
    "IOSR Journal of Computer Engineering (IOSR-JCE), Volume 23, Issue 4, Ser. I, pp. 16–21.",
    "https://www.iosrjournals.org/iosr-jce/papers/Vol23-issue4/Ser-1/C2304011621.pdf",
  ],
];

const contacts = [
  ["Email", "dishetiya@gmail.com", "mailto:dishetiya@gmail.com"],
  ["LinkedIn", "linkedin.com/in/dishetiya", "https://www.linkedin.com/in/dishetiya"],
  ["GitHub", "github.com/disha295", "https://github.com/disha295"],
  ["Resume", "PDF", "/doc/DishaShetiya-Resume.pdf"],
];

const Section = ({ id, children }) => (
  <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-6 border-t-2 border-ink pb-12 pt-5">
    <h2 id={`${id}-h`} className="mb-5 font-slab text-2xl font-extrabold">{sections.find(([s]) => s === id)[1]}</h2>
    {children}
  </section>
);

const Rows = ({ rows }) => (
  <dl>
    {rows.map(([term, text]) => (
      <div key={term + text} className="grid gap-1 border-b border-line py-3 first:pt-0 last:border-0 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
        <dt className="font-semibold">{term}</dt>
        <dd className="max-w-prose leading-relaxed text-stone">{text}</dd>
      </div>
    ))}
  </dl>
);

const Photo = ({ n, h, alt, className = "" }) => (
  <img src={`/media/disha-${n}.webp`} alt={alt} width="900" height={h} loading={n === 1 ? "eager" : "lazy"} className={`w-full rounded-lg object-cover ${className}`} />
);

const ModelCard = () => (
  <div className="px-5 py-14 sm:px-8 lg:px-12">
    <header className="max-w-3xl">
      <h1 className="font-slab text-5xl font-extrabold sm:text-6xl">Disha Shetiya</h1>
      <p className="mt-3 text-xl font-semibold text-accentText">AI engineer who designs</p>
      <p className="mt-1 text-stone">Chicago</p>
    </header>

    <div className="mt-12 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
      <nav aria-label="On this page" className="mb-10 lg:mb-0">
        <ul className="flex flex-wrap gap-x-5 lg:sticky lg:top-6 lg:block">
          {sections.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="flex min-h-[44px] items-center text-sm font-semibold underline-offset-4 hover:underline">{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0 max-w-4xl">
        <Section id="overview">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_16rem]">
            <p className="max-w-prose text-[17px] leading-relaxed">
              This is my model card: what I learned from, what I have measured, what I am good for and where I fall short. I build LLM and RAG systems, evaluate them, and design the interfaces people use them through.
            </p>
            <div className="mx-auto w-full max-w-xs space-y-3">
              <Photo n={1} h="1601" alt="Disha holding a fluffy white dog" className="aspect-[3/4]" />
              <div className="grid grid-cols-2 gap-3">
                <Photo n={5} h="1200" alt="Disha seated in front of a warmly lit wooden wall" className="aspect-square" />
                <Photo n={7} h="954" alt="Disha posing with arms out inside a large round green alcove" className="aspect-square" />
              </div>
            </div>
          </div>
        </Section>

        <Section id="training">
          <Rows rows={training} />
        </Section>

        <Section id="evaluations">
          <table className="w-full text-left">
            <thead className="sr-only sm:not-sr-only">
              <tr className="border-b border-ink text-sm">
                <th scope="col" className="py-2 pr-4">Metric</th>
                <th scope="col" className="py-2 pr-4">Result</th>
                <th scope="col" className="py-2">Where it was measured</th>
              </tr>
            </thead>
            <tbody>
              {results.map(([key, where]) => (
                <tr key={key} className="block border-b border-line py-3 sm:table-row sm:py-0">
                  <th scope="row" className={`block font-semibold${evidence[key].label.startsWith("mAP") ? "" : " first-letter:uppercase"} sm:table-cell sm:py-3 sm:pr-4`}>{evidence[key].label}</th>
                  <td className="block font-mono font-semibold sm:table-cell sm:py-3 sm:pr-4">{evidence[key].value}</td>
                  <td className="block text-[15px] text-stone sm:table-cell sm:py-3">{where}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>

        <Section id="capabilities">
          <Rows rows={skills} />
        </Section>

        <Section id="use">
          <p className="mb-5 max-w-prose leading-relaxed">Roles I am a fit for:</p>
          <Rows rows={uses} />
        </Section>

        <Section id="limitations">
          <div className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
            <ul className="max-w-prose list-disc space-y-3 pl-5 text-[17px] leading-relaxed">
              {limitations.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <DogClip />
          </div>
        </Section>

        <Section id="releases">
          <ol>
            {releases.map(([when, role, line]) => (
              <li key={when} className="grid gap-1 border-b border-line py-4 first:pt-0 last:border-0 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
                <p className="font-mono text-sm">{when}</p>
                <div>
                  <h3 className="font-semibold">{role}</h3>
                  <p className="mt-1 max-w-prose leading-relaxed text-stone">{line}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="citations">
          <ol className="max-w-prose list-decimal space-y-4 pl-5 leading-relaxed">
            {papers.map(([authors, title, venue, url]) => (
              <li key={title}>
                {authors} <a href={url} target="_blank" rel="noreferrer" className="font-semibold underline underline-offset-4">{title}</a>. {venue}
              </li>
            ))}
          </ol>
        </Section>

        <Section id="contact">
          <dl>
            {contacts.map(([term, text, href]) => (
              <div key={term} className="grid border-b border-line last:border-0 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
                <dt className="flex items-center pt-2 font-semibold sm:pt-0">{term}</dt>
                <dd>
                  <a href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noreferrer" className="flex min-h-[44px] items-center break-all underline underline-offset-4">{text}</a>
                </dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </div>
  </div>
);

export default ModelCard;
