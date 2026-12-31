import { Link } from "react-router-dom";

const ORDER = [
  ["brilliant-builders", "Brilliant Builders"],
  ["angstrom", "Angstrom"],
  ["hr-chatbot", "HR Chatbot"],
  ["hearttrend", "HeartTrend"],
  ["recommendation-system", "Recommendation System"],
];

const NextProject = ({ slug }) => {
  const [next, name] = ORDER[(ORDER.findIndex(([s]) => s === slug) + 1) % ORDER.length];
  return (
    <nav aria-label="Next project" className="gutter pb-20 pt-8">
      <Link to={`/work/${next}`} className="group flex flex-wrap items-center gap-x-8 gap-y-2 rounded-xl active:opacity-55">
        <img src={`/media/obj-${next}.webp`} alt="" width="1200" height="900" loading="lazy" className="h-auto w-40 sm:w-56" />
        <span>
          <span className="block text-stone">Next project</span>
          <span className="block text-big underline decoration-transparent decoration-2 underline-offset-[0.14em] group-hover:decoration-accentText">{name}</span>
        </span>
      </Link>
    </nav>
  );
};

export default NextProject;
