import { Link } from "react-router-dom";

const NextProject = ({ to, title, light = false }) => (
  <nav aria-label="Next project" className="border-t border-line px-5 py-14 sm:px-8 lg:px-12">
    <Link to={to} className="group inline-block min-h-[44px]">
      <span className="block text-[15px] text-stone">Next project</span>
      <span className={`mt-1 block text-4xl underline-offset-8 group-hover:underline sm:text-6xl ${light ? "font-sans font-light" : "font-slab font-extrabold"}`}>
        {title} <span aria-hidden="true">→</span>
      </span>
    </Link>
  </nav>
);

export default NextProject;
