import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusTag from "../StatusTag";
import useInView from "../../interaction/useInView";
import useReducedMotion from "../study/useReducedMotion";
import corpus from "../../data/corpus";
import { analyze } from "../../match/engine";

// Verdicts come from the real engine (word matching only; /match also compares meaning).
const rows = analyze(["Build RAG pipelines", "3+ years of Kubernetes", "Real-time SLAM"], corpus);

const MatchStrip = () => {
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [ref, inView] = useInView({ threshold: 0.4 });
  const still = useReducedMotion();
  const row = rows[i];

  useEffect(() => {
    if (!inView || held || still) return;
    const id = setTimeout(() => setI((n) => (n + 1) % rows.length), 2600);
    return () => clearTimeout(id);
  }, [i, inView, held, still]);

  return (
    <section ref={ref} className="px-5 py-24 sm:px-8 lg:px-12 lg:py-36">
      <h2 className="max-w-3xl font-slab text-3xl font-extrabold sm:text-5xl">Paste your job post. I will show you where I fall short too.</h2>
      <p className="mt-10 text-sm text-stone">Example</p>
      <Link to="/match" data-snap="try match" className="mt-2 flex min-h-[8rem] flex-col justify-center gap-4 border-y-2 border-ink py-6 active:scale-[0.99] md:flex-row md:items-center md:justify-between">
        <span key={row.text} className="block font-slab text-[clamp(1.75rem,5.4vw,5.5rem)] font-extrabold leading-tight">
          <Typed text={row.text} still={still} />
          <span aria-hidden="true" className="text-accentText">|</span>
        </span>
        <span key={`tag-${i}`} ref={(el) => stamp(el, still)} className="inline-block origin-left self-start md:origin-right md:scale-[2] md:self-center">
          <StatusTag status={row.status} />
        </span>
        <span className="sr-only">Check a job post</span>
      </Link>
      <div className="mt-4 flex flex-wrap gap-x-6" role="group" aria-label="Example requirements" onPointerLeave={() => setHeld(false)}>
        {rows.map((r, n) => (
          <button key={r.text} type="button" aria-pressed={i === n} onClick={() => { setI(n); setHeld(true); }} className="min-h-[44px] text-sm font-semibold text-stone underline-offset-8 active:scale-[0.97] aria-pressed:text-ink aria-pressed:underline">
            {r.text}
          </button>
        ))}
      </div>
      <Link to="/match" className="btn-primary mt-8">Check me against your job</Link>
    </section>
  );
};

const stamp = (el, still) => {
  if (el && !still && !el.dataset.done) {
    el.dataset.done = "1";
    el.animate([{ opacity: 0, translate: "0 -14px" }, { opacity: 0, offset: 0.6 }, { opacity: 1, translate: "0 0" }], { duration: 800, easing: "ease-out" });
  }
};

const Typed = ({ text, still }) => {
  const [n, setN] = useState(still ? text.length : 0);
  useEffect(() => {
    if (n >= text.length) return;
    const id = setTimeout(() => setN(n + 1), 25);
    return () => clearTimeout(id);
  }, [n, text]);
  return <>{text.slice(0, n)}</>;
};

export default MatchStrip;
