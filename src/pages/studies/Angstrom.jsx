import BrowserFrame from "../../components/BrowserFrame";
import NextProject from "../../components/study/NextProject";
import { evidence } from "../../data/evidence";

const wrap = "px-5 py-20 sm:px-8 lg:px-12 lg:py-32";
const h2 = "font-sans text-4xl font-light sm:text-6xl";
const body = "max-w-[65ch] text-[17px] leading-relaxed text-stone";
const numeral = "font-sans text-7xl font-extralight leading-none sm:text-8xl lg:text-9xl";

const shots = [
  { img: "ang-approach-site", path: "", alt: "Our approach section with four steps beside a site plan drawing", text: "Approach. Four short steps set beside a site plan, with a large thin 04.", cls: "lg:col-span-12" },
  { img: "ang-projects-site", path: "/project", alt: "Projects page showing a rendering of townhouses above project names", text: "Projects. A wide rendering first, then each project with its type.", cls: "lg:col-span-7" },
  { img: "ang-services-site", path: "/services", alt: "Services page heading over a soft blue background and drawings of buildings", text: "Services. A centered light heading, with drawn facades rising from the bottom edge.", cls: "lg:col-span-5 lg:mt-24" },
  { img: "ang-vdc-site", path: "/services/virtual-design-and-construction", alt: "Virtual Design and Construction page heading with a button to Brilliant Builders", text: "Virtual design and construction. The same layout, with a button through to Brilliant Builders.", cls: "lg:col-span-8 lg:col-start-3" },
];

const pipeline = [
  ["Corpus", "Procurement records held in DuckDB, a database that runs analysis directly on local files."],
  ["Extraction", "A self-hosted Qwen2.5-32B model on DGX Spark pulls out structured fields, each with an evidence quote from the record."],
  ["Gold labels", "I designed an evaluation against hand-checked answers, used to correct the model's counts for classifier error."],
  ["Wilson intervals", "A range around each rate that shows how much a limited sample can be trusted."],
  ["Cohen's kappa", "How often two annotators agree, after discounting agreement by chance."],
];

const Angstrom = () => (
  <article>
    <header className="px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
      <h1 className="font-sans text-5xl font-light leading-[1.05] sm:text-7xl lg:text-8xl">Angstrom Design + Build</h1>
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <p className={body}>
          AI developer and web designer. I designed the company website in Framer, and I build the research and field tools behind it.
        </p>
        <a href="https://www.angstromdesignbuild.com" target="_blank" rel="noreferrer" className="btn-primary shrink-0 self-start">Visit angstromdesignbuild.com</a>
      </div>
      <BrowserFrame src="/media/ang-hero-site.webp" alt="Angstrom home page with the headline Building a stronger future, by elevating those who create it" url="angstromdesignbuild.com" className="mt-12" />
    </header>

    <section className={wrap} aria-labelledby="framer">
      <h2 id="framer" className={h2}>Designing the site in Framer</h2>
      <p className={`mt-6 ${body}`}>The site covers the home page, projects, services, the team and a quote form.</p>
      <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-x-8">
        {shots.map((s) => (
          <div key={s.img} className={s.cls}>
            <BrowserFrame src={`/media/${s.img}.webp`} alt={s.alt} url={`angstromdesignbuild.com${s.path}`} />
            <p className={`mt-3 ${body}`}>{s.text}</p>
          </div>
        ))}
      </div>
    </section>

    <section className={`border-t border-line ${wrap}`} aria-labelledby="research">
      <h2 id="research" className={h2}>Procurement research pipeline</h2>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <p className={numeral}>{evidence.corpus.value}</p>
          <p className="mt-3 text-stone">{evidence.corpus.label}</p>
          <p className={`mt-8 ${body}`}>I&apos;m building this pipeline to get structured, checkable facts out of a large set of records.</p>
        </div>
        <dl>
          {pipeline.map(([term, text]) => (
            <div key={term} className="grid gap-2 border-t border-line py-6 sm:grid-cols-[11rem_1fr]">
              <dt className="text-xl font-light">{term}</dt>
              <dd className={body}>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    <section className={`border-t border-line ${wrap}`} aria-labelledby="field">
      <h2 id="field" className={h2}>Field tracking platform</h2>
      <p className={`mt-6 ${body}`}>
        Field data was tracked on paper, and that was slowing collection down. I owned the fix end to end: I architected and shipped a replacement with Next.js, Node.js, React Native, Docker and PostgreSQL.
      </p>
      <div className="mt-14 flex flex-wrap gap-x-20 gap-y-10">
        {[["8", "construction units"], ["709", "scope items"]].map(([n, l]) => (
          <p key={l}>
            <span className={`block ${numeral}`}>{n}</span>
            <span className="mt-3 block text-stone">{l}</span>
          </p>
        ))}
      </div>
      <div className="mt-14 border-t border-ink pt-8">
        <p className="font-sans text-4xl font-extralight sm:text-6xl">{evidence.rfi.value}</p>
        <p className="mt-3 text-stone">{evidence.rfi.label}</p>
      </div>
    </section>

    <NextProject to="/work/hr-chatbot" title="HR Chatbot" light />
  </article>
);

export default Angstrom;
