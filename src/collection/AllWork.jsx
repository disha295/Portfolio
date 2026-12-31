import { Link } from "react-router-dom";
import { objectImage, projects } from "./data";

const AllWork = () => (
  <section className="all gutter" aria-labelledby="h-all">
    <h2 id="h-all" className="text-big">All work</h2>
    <ul>
      {projects.map((p) => (
        <li key={p.slug}>
          <img src={objectImage(p.slug)} alt="" width="240" height="180" loading="lazy" />
          <div>
            <h3 className="text-sub">{p.title}</h3>
            <p className="text-stone">{p.brief}</p>
            <p className="links">
              <Link className="tl" to={`/work/${p.slug}`}>Story<span className="sr-only"> of {p.title}</span></Link>
              <a className="tl" href={p.external[1]} target="_blank" rel="noreferrer">{p.external[0]}<span className="sr-only"> for {p.title}</span></a>
            </p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default AllWork;
