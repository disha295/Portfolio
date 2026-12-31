import { useState } from "react";
import { Link } from "react-router-dom";
import projects from "../data/projects";

const filters = [["all", "All"], ["ai", "AI"], ["design", "Design"]];

const Work = () => {
  const [tag, setTag] = useState("all");
  const shown = projects.filter((p) => tag === "all" || p.tags.includes(tag));
  return (
    <section className="px-5 py-14 sm:px-8 lg:px-12">
      <h1 className="font-slab text-5xl font-extrabold">Work</h1>
      <div className="mt-6 flex gap-2" role="group" aria-label="Filter projects">
        {filters.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tag === id} onClick={() => setTag(id)} className="min-h-[44px] rounded-full border border-ink px-5 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-paper">
            {label}
          </button>
        ))}
      </div>
      <ul className="mt-10">
        {shown.map((p) => (
          <li key={p.slug} className="border-t border-line">
            <Link to={`/work/${p.slug}`} className="group grid gap-2 py-8 md:grid-cols-[1fr_1.2fr] md:gap-10">
              <h2 className="font-slab text-3xl font-extrabold underline-offset-8 group-hover:underline">{p.title}</h2>
              <p className="max-w-prose leading-relaxed text-stone">{p.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Work;
