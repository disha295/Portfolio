import { useEffect, useState } from "react";
import { projects } from "./data";
import { reducedMotion } from "./context";

// Five short ticks at the edge: where you are in the work, and a way to jump
const Ruler = () => {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id);
        setCurrent([...seen][0] ?? null);
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    projects.forEach((p) => io.observe(document.getElementById(`work-${p.slug}`)));
    return () => io.disconnect();
  }, []);

  return (
    <nav className={`ruler${current ? " on" : ""}`} aria-label="Projects">
      {projects.map((p) => (
        <button
          key={p.slug}
          type="button"
          aria-current={current === `work-${p.slug}` ? "true" : undefined}
          onClick={() => document.getElementById(`work-${p.slug}`).scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" })}
        >
          <span>{p.title}</span>
          <i />
        </button>
      ))}
    </nav>
  );
};

export default Ruler;
