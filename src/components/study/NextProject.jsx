import { Link } from "react-router-dom";
import projects from "../../data/projects";

const shown = "group-hover:[clip-path:inset(0)] group-focus-visible:[clip-path:inset(0)] max-sm:[clip-path:inset(0)]";

const NextProject = ({ to, title, light = false, image = projects.find((p) => to === `/work/${p.slug}`)?.image?.src }) => (
  <nav aria-label="Next project" className="border-t border-line">
    <Link to={to} data-snap="off" className="group relative flex min-h-[18rem] items-end overflow-hidden px-5 py-8 focus-visible:-outline-offset-4 active:scale-[0.995] sm:min-h-[28rem] sm:px-8 lg:px-12">
      {image && (
        <img
          src={image}
          alt=""
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover object-top [clip-path:inset(0_0_0_52%)] transition-[clip-path] duration-500 ease-out motion-reduce:transition-none ${shown}`}
        />
      )}
      <span className="relative block max-w-full bg-paper px-4 py-3 text-ink">
        <span className="block text-[15px] text-stone">Next project</span>
        <span className={`block text-4xl sm:text-7xl ${light ? "font-sans font-light" : "font-slab font-extrabold"}`}>
          {title} <span aria-hidden="true" className="inline-block transition-transform duration-200 group-hover:translate-x-3">→</span>
        </span>
      </span>
    </Link>
  </nav>
);

export default NextProject;
