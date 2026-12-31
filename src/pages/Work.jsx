import { useState } from "react";
import { Link } from "react-router-dom";
import projects from "../data/projects";

const filters = [["all", "All"], ["ai", "AI"], ["design", "Design"]];
const tagNames = { ai: "AI", design: "Design" };
const large = ["brilliant-builders", "angstrom"];
const tagText = (p) => p.tags.map((t) => tagNames[t]).join(", ");

const Work = () => {
  const [tag, setTag] = useState("all");
  const shown = projects.filter((p) => tag === "all" || p.tags.includes(tag));
  const big = shown.filter((p) => large.includes(p.slug));
  const small = shown.filter((p) => !large.includes(p.slug));
  return (
    <section className="px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="font-slab text-5xl font-extrabold sm:text-6xl">Work</h1>
      <div className="mt-6 flex gap-2" role="group" aria-label="Filter projects">
        {filters.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tag === id} onClick={() => setTag(id)} className="min-h-[44px] min-w-[44px] rounded-full border border-ink px-5 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-paper">
            {label}
          </button>
        ))}
      </div>

      {big.length > 0 && (
        <ul className="mt-12 grid gap-x-10 gap-y-14 lg:grid-cols-2">
          {big.map((p) => (
            <li key={p.slug}>
              <Link to={`/work/${p.slug}`} className="group block">
                <img src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} className="aspect-[16/10] w-full rounded-xl border border-line object-cover object-right-top" />
                <h2 className="mt-5 font-slab text-3xl font-extrabold underline-offset-8 group-hover:underline">{p.title}</h2>
                <p className="mt-1 text-sm font-semibold text-accentText">{tagText(p)}</p>
                <p className="mt-3 max-w-prose leading-relaxed text-stone">{p.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {small.length > 0 && (
        <ul className="mt-16">
          {small.map((p) => (
            <li key={p.slug} className="border-t border-line">
              <Link to={`/work/${p.slug}`} className="group grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-4 py-6 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-8">
                <img src={p.image.src} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-md border border-line object-cover object-top" />
                <div className="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
                  <div>
                    <h2 className="font-slab text-xl font-extrabold underline-offset-4 group-hover:underline sm:text-2xl">{p.title}</h2>
                    <p className="mt-1 text-sm font-semibold text-accentText">{tagText(p)}</p>
                  </div>
                  <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-stone lg:mt-0">{p.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Work;
