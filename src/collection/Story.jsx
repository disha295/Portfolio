import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { STEP_NAMES, objectImage } from "./data";
import { reducedMotion, useCollection } from "./context";

// One project coming apart. The section is tall; the stage stays put while you scroll.
const Story = ({ project: p, first, flat }) => {
  const reg = useCollection();
  const section = useRef(null);
  const pin = useRef(null);
  const [step, setStep] = useState(0);
  const [src, width, height, alt] = p.screen;

  useEffect(() => {
    if (flat) return;
    const root = section.current;
    const q = (s) => root.querySelector(s);
    reg.stories.set(p.slug, {
      section: root,
      pin: pin.current,
      stage: q(".stage"),
      words: q(".words"),
      screen: q(".screen"),
      svg: q(".leader"),
      path: q(".leader path"),
      dot: q(".leader circle"),
      headings: [...root.querySelectorAll(".step h3 span")],
      step: 0,
      onStep: setStep,
    });
    reg.api?.wake();
    return () => reg.stories.delete(p.slug);
  }, [reg, p.slug, flat]);

  const go = (n) => {
    const root = section.current;
    const head = parseFloat(getComputedStyle(pin.current).top) || 0;
    const total = root.offsetHeight - pin.current.offsetHeight;
    window.scrollTo({ top: root.getBoundingClientRect().top + window.scrollY - head + (total * n) / 4, behavior: reducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section ref={section} id={`work-${p.slug}`} className={`story${first ? " story-first" : ""}`} aria-labelledby={`h-${p.slug}`}>
      <div ref={pin} className="pin">
        {flat ? (
          <img className="flat-object" src={objectImage(p.slug)} alt={p.object} width="1200" height="900" loading="lazy" />
        ) : (
          <>
            <div className="stage" role="img" aria-label={p.object} />
            <svg className="leader" aria-hidden="true">
              <path />
              <circle r="4" />
            </svg>
          </>
        )}
        <img className="screen" src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />

        <div className="words">
          <h2 id={`h-${p.slug}`} className="text-big">{p.title}</h2>
          <p className="line">{p.line}</p>
          {!flat && (
            <div className="row" role="group" aria-label={`Steps for ${p.title}`}>
              {STEP_NAMES.map((name, i) => (
                <button key={name} type="button" aria-current={step === i + 1 ? "step" : undefined} onClick={() => go(i + 1)}>{name}</button>
              ))}
            </div>
          )}
          <div className="steps">
            {!flat && <p className={`step hint${step === 0 ? " on" : ""}`} aria-hidden="true">Scroll to take it apart.</p>}
            {p.steps.map(([heading, sentence], i) => (
              <div key={heading} className={`step${step === i + 1 ? " on" : ""}`}>
                <h3 className="text-sub"><span>{heading}</span></h3>
                {sentence && <p>{sentence}</p>}
              </div>
            ))}
          </div>
          <p className="links">
            <Link className="tl" to={`/work/${p.slug}`}>Read the full story<span className="sr-only"> of {p.title}</span></Link>
            <a className="tl" href={p.external[1]} target="_blank" rel="noreferrer">{p.external[0]}</a>
          </p>
          {p.note && <p className="note">{p.note}</p>}
        </div>
      </div>
    </section>
  );
};

export default Story;
