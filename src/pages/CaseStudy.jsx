import { Link, useParams } from "react-router-dom";
import projects from "../data/projects";
import NotFound from "./NotFound";

const h2 = "font-slab text-2xl font-extrabold sm:text-3xl";
const row = "mt-16 grid gap-4 border-t border-line pt-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12";

const CaseStudy = () => {
  const { slug } = useParams();
  const i = projects.findIndex((x) => x.slug === slug);
  const p = projects[i];
  if (!p?.does) return <NotFound />;
  const next = projects[(i + 1) % projects.length];
  return (
    <article className="px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="break-words font-slab text-4xl font-extrabold sm:text-6xl">{p.title}</h1>
      <p className="mt-3 font-semibold text-accentText">{p.role}</p>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone">{p.summary}</p>
      <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary mt-8">{p.linkLabel}</a>
      <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className="mt-12 h-auto w-full max-w-5xl rounded-xl border border-line" />

      <section className={row}>
        <h2 className={h2}>What it does</h2>
        <ul className="max-w-prose list-disc space-y-3 pl-5 text-[17px] leading-relaxed">
          {p.does.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>
      {p.gallery && (
        <div className="mt-10 grid items-start gap-5 sm:grid-cols-3">
          {p.gallery.map((g) => (
            <a key={g.src} href={g.src} target="_blank" rel="noreferrer" className="block">
              <img src={g.src} alt={`${g.alt} (opens full size)`} loading="lazy" className="aspect-[4/3] w-full rounded-lg border border-line object-cover object-top" />
            </a>
          ))}
        </div>
      )}
      <section className={row}>
        <h2 className={h2}>How it&rsquo;s built</h2>
        <dl className="max-w-3xl">
          {p.built.map(([term, text]) => (
            <div key={term} className="grid gap-1 border-b border-line py-3 first:pt-0 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="font-semibold">{term}</dt>
              <dd className="leading-relaxed text-stone">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={row}>
        <h2 className={h2}>What I&rsquo;d improve</h2>
        <ol className="max-w-prose list-decimal space-y-3 pl-5 text-[17px] leading-relaxed">
          {p.improve.map((t) => <li key={t}>{t}</li>)}
        </ol>
      </section>

      <Link to={`/work/${next.slug}`} className="group mt-20 block border-t-2 border-ink pt-6">
        <span className="text-stone">Next project</span>
        <span className="mt-1 block font-slab text-3xl font-extrabold underline-offset-8 group-hover:underline">{next.title}</span>
      </Link>
    </article>
  );
};

export default CaseStudy;
