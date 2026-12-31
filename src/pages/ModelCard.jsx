import Opening from "../components/card/Opening";
import Timeline from "../components/card/Timeline";
import Capabilities from "../components/card/Capabilities";
import DogClip from "../components/card/DogClip";
import { evidence } from "../data/evidence";
import corpus from "../data/corpus";

const sections = [
  ["evaluations", "Evaluations"],
  ["releases", "Release history"],
  ["capabilities", "Capabilities"],
  ["training", "Training data"],
  ["use", "Intended use"],
  ["limitations", "Known limitations"],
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

// [evidence key, corpus line that is the source, where]
const results = [
  ["reviewTime", "dgx", "Brilliant Builders document pipeline, Angstrom"],
  ["rfps", "dgx", "Brilliant Builders document pipeline, Angstrom"],
  ["wins", "dgx", "Brilliant Builders document pipeline, Angstrom"],
  ["corpus", "research", "Procurement research pipeline, Angstrom"],
  ["classes", "detector", "Construction safety detection, Angstrom"],
  ["map", "detector", "Construction safety detection, Angstrom"],
  ["slam", "slam", "Wearable safety device, Angstrom"],
  ["rfi", "rfi", "Field tracking software, Angstrom"],
  ["hrQueries", "hr-rag", "HR chatbot, University of Illinois Springfield"],
];
const sourceText = Object.fromEntries(corpus.map((c) => [c.id, c.text]));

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

const Section = ({ id, title, className = "", children }) => (
  <section id={id} aria-labelledby={`${id}-h`} className={`scroll-mt-6 ${className}`}>
    <h2 id={`${id}-h`} className="mb-8 max-w-3xl font-slab text-3xl font-extrabold sm:text-5xl">{title}</h2>
    {children}
  </section>
);

const Rows = ({ rows }) => (
  <dl>
    {rows.map(([term, text]) => (
      <div key={term + text} className="grid gap-1 py-3 sm:grid-cols-[16rem_minmax(0,1fr)] sm:gap-6">
        <dt className="font-semibold">{term}</dt>
        <dd className="max-w-prose leading-relaxed text-stone">{text}</dd>
      </div>
    ))}
  </dl>
);

const ModelCard = () => (
  <div>
    <Opening />
    <div className="px-5 pb-24 pt-16 sm:px-8 lg:grid lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-14 lg:px-12">
      <nav aria-label="On this page" className="hidden lg:block">
        <ul className="sticky top-6">
          {sections.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className="flex min-h-[44px] items-center text-sm font-semibold underline-offset-4 hover:underline">{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0 space-y-28">
        <Section id="evaluations" title="What I have measured. Open a line to see where.">
          {results.map(([key, id, where]) => (
            <details key={key} className="group border-b border-line">
              <summary className="flex min-h-[44px] cursor-pointer list-none items-baseline justify-between gap-4 py-3 active:scale-[0.99] [&::-webkit-details-marker]:hidden">
                <span className="font-slab text-[clamp(1.5rem,3.6vw,3.5rem)] font-extrabold leading-tight">
                  <span className="text-accentText">{evidence[key].value}</span> {evidence[key].label}
                </span>
                <span aria-hidden="true" className="text-3xl transition-transform duration-200 group-open:rotate-45">+</span>
              </summary>
              <div className="pb-6 lg:ml-[30%]">
                <p className="font-semibold">{where}</p>
                <p className="mt-1 max-w-prose leading-relaxed text-stone">{sourceText[id]} Source: my resume.</p>
              </div>
            </details>
          ))}
        </Section>

        <Section id="releases" title="Release history, drawn to scale.">
          <Timeline />
        </Section>

        <Section id="capabilities" title="Touch a skill. See where it shipped.">
          <Capabilities />
        </Section>

        <Section id="training" title="What I learned from." className="lg:grid lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-12 lg:[&>h2]:col-span-2">
          <Rows rows={training} />
          <img src="/media/disha-5.webp" alt="Disha seated in front of a warmly lit wooden wall" width="900" height="1200" loading="lazy" className="ml-auto mt-10 h-auto w-3/4 max-w-sm lg:-mt-40 lg:w-full" />
        </Section>

        <Section id="use" title="Roles I am a fit for.">
          <p className="mb-6 max-w-prose text-[17px] leading-relaxed">I build LLM and RAG systems, evaluate them, and design the interfaces people use them through.</p>
          <Rows rows={uses} />
        </Section>

        <Section id="limitations" title="Where I fall short.">
          <ul className="mb-8 max-w-3xl space-y-3 font-slab text-xl font-extrabold sm:text-3xl">
            {limitations.map((t) => <li key={t}>{t}</li>)}
          </ul>
          <div className="-mx-5 sm:-mx-8 lg:-mr-12 lg:ml-0">
            <DogClip className="h-64 sm:h-80 lg:h-[30rem]" />
          </div>
        </Section>

        <Section id="citations" title="Two papers, both 2021.">
          <ol className="max-w-3xl space-y-6 leading-relaxed">
            {papers.map(([authors, title, venue, url]) => (
              <li key={title}>
                <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center font-slab text-2xl font-extrabold underline underline-offset-4">{title}</a>
                <p className="text-stone">{authors} {venue}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="contact" title="Say hello." className="relative">
          <ul className="max-w-xl">
            {contacts.map(([term, text, href]) => (
              <li key={term}>
                <a href={href} target={href.startsWith("mailto") ? undefined : "_blank"} rel="noreferrer" className="flex min-h-[52px] flex-wrap items-center gap-x-4 underline-offset-4 hover:underline">
                  <span className="w-20 text-stone">{term}</span>
                  <span className="break-all font-semibold">{text}</span>
                </a>
              </li>
            ))}
          </ul>
          <img src="/media/disha-7.webp" alt="Disha posing with arms out inside a large round green alcove" width="900" height="954" loading="lazy" className="ml-auto mt-8 h-auto w-40 rounded-full sm:w-52 lg:absolute lg:right-[8%] lg:top-0 lg:mt-0 lg:w-64" />
        </Section>
      </div>
    </div>
  </div>
);

export default ModelCard;
