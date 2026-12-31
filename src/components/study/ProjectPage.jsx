import { useEffect, useState } from "react";
import NextProject from "./NextProject";
import { Out } from "./Study";
import useHashJump from "./useHashJump";
import projects from "../../data/projects";

// Every project page is the same four parts, in the same order as the homepage.
const PARTS = [["design", "Design"], ["code", "Code"], ["ai", "AI model"], ["result", "Result"]];
const ROW = 52; // height of the sticky row

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Sits right under the site header, whose height is --head
const Parts = () => {
  const [on, setOn] = useState(null);
  useEffect(() => {
    const read = () => {
      const line = (document.querySelector("header")?.offsetHeight ?? 0) + ROW + innerHeight * 0.3;
      setOn(PARTS.filter(([id]) => document.getElementById(id)?.getBoundingClientRect().top <= line).pop()?.[0] ?? "design");
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);

  return (
    <nav aria-label="Parts of this project" className="gutter sticky z-20 flex gap-x-5 bg-paper sm:gap-x-9" style={{ top: "var(--head)", height: ROW }}>
      {PARTS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-current={on === id ? "step" : undefined}
          onClick={() => document.getElementById(id).scrollIntoView({ behavior: calm() ? "auto" : "smooth" })}
          className="min-h-[44px] min-w-[44px] whitespace-nowrap text-left text-stone transition-colors hover:text-ink aria-[current]:font-semibold aria-[current]:text-ink"
        >
          {label}
        </button>
      ))}
    </nav>
  );
};

const ObjectRender = ({ slug }) => {
  const [gone, setGone] = useState(false);
  return (
    <div className="mx-auto aspect-[4/3] w-full max-w-[640px]">
      {!gone && <img src={`/media/obj-${slug}.webp`} alt="" width="1200" height="900" onError={() => setGone(true)} className="h-full w-full object-contain" />}
    </div>
  );
};

// parts: { design, code, ai, result }, each { title, line, body }
const ProjectPage = ({ slug, name, line, parts }) => {
  const p = projects.find((x) => x.slug === slug);
  useHashJump();

  return (
    <article>
      <header className="gutter grid items-center gap-x-12 gap-y-4 pb-10 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pb-14 lg:pt-12">
        <div>
          <h1 className="text-name [font-size:clamp(2.1rem,4.4vw,4.5rem)]">{name}</h1>
          <p className="mt-5 max-w-[34ch] text-[1.25rem] leading-relaxed">{line}</p>
          <p className="mt-3 text-stone">{p.role}</p>
          <p className="mt-3">
            <Out href={p.link}>{p.linkLabel}</Out>
          </p>
        </div>
        <ObjectRender slug={slug} />
      </header>
      <Parts />
      {PARTS.map(([id]) => (
        <section key={id} id={id} aria-labelledby={`${id}-h`} className="py-16 lg:py-24" style={{ scrollMarginTop: ROW }}>
          <div className="gutter mb-10">
            <h2 id={`${id}-h`} className="max-w-[22ch] text-big">{parts[id].title}</h2>
            <p className="mt-3 max-w-[62ch] text-stone">{parts[id].line}</p>
          </div>
          {parts[id].body}
        </section>
      ))}
      <NextProject slug={slug} />
    </article>
  );
};

export default ProjectPage;
