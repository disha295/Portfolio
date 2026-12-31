import { useEffect, useRef } from "react";
import { objectImage, projects } from "./data";
import { reducedMotion, useCollection } from "./context";

// The five objects together. Each one is a button that goes to its story.
const StillLife = ({ flat }) => {
  const reg = useCollection();
  const el = useRef(null);

  useEffect(() => {
    if (flat) return;
    const pick = (selector) => Object.fromEntries([...el.current.querySelectorAll(selector)].map((n) => [n.dataset.k, n]));
    reg.still = { el: el.current, buttons: pick(".obj"), tips: pick(".tip"), active: null };
    reg.api?.wake();
    return () => (reg.still = null);
  }, [reg, flat]);

  const set = (slug) => {
    if (!reg.still) return;
    reg.still.active = slug;
    reg.api?.wake();
  };
  const go = (slug) => document.getElementById(`work-${slug}`)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });

  return (
    <section className="still" aria-label="Five projects">
      <div ref={el} className="stage">
        {projects.map((p) => (
          <div key={p.slug} className="contents">
            <button
              type="button"
              className="obj"
              data-k={p.slug}
              aria-describedby={`tip-${p.slug}`}
              onClick={() => go(p.slug)}
              onPointerEnter={() => set(p.slug)}
              onPointerLeave={() => set(null)}
              onFocus={() => set(p.slug)}
              onBlur={() => set(null)}
            >
              {flat ? <img src={objectImage(p.slug)} alt="" /> : null}
              <span className="sr-only">{p.title}</span>
            </button>
            <span className="tip" id={`tip-${p.slug}`} data-k={p.slug}>
              <b>{p.title}</b>
              <span>{p.brief}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StillLife;
