import { useParams } from "react-router-dom";
import projects from "../data/projects";
import MetricStrip from "../components/MetricStrip";
import NotFound from "./NotFound";

const CaseStudy = () => {
  const { slug } = useParams();
  const p = projects.find((x) => x.slug === slug);
  if (!p) return <NotFound />;
  return (
    <article className="px-5 py-14 sm:px-8 lg:px-12">
      <p className="font-semibold text-accentText">{p.role}</p>
      <h1 className="mt-3 font-slab text-5xl font-extrabold sm:text-6xl">{p.title}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-stone">{p.summary}</p>
      <a href={p.link} target="_blank" rel="noreferrer" className="btn-primary mt-8">{p.linkLabel}</a>
      {p.metrics.length > 0 && (
        <div className="mt-16">
          <MetricStrip keys={p.metrics} />
        </div>
      )}
    </article>
  );
};

export default CaseStudy;
