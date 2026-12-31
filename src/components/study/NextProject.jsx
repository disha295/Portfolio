import { Link } from "react-router-dom";

const NEXT = {
  "brilliant-builders": ["Next, I designed and coded", "Brilliant Builders"],
  angstrom: ["Next, I designed", "Angstrom"],
  "hr-chatbot": ["Next, I built an", "HR Chatbot"],
  hearttrend: ["Next, I built", "HeartTrend"],
  "recommendation-system": ["Next, I built a", "Recommendation System"],
};

const NextProject = ({ slug }) => (
  <nav aria-label="Next project" className="gutter py-28 lg:py-40">
    <p className="max-w-[17em] text-big text-stone">
      {NEXT[slug][0]} <Link to={`/work/${slug}`} className="name">{NEXT[slug][1]}</Link>.
    </p>
  </nav>
);

export default NextProject;
