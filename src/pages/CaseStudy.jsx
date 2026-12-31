import { useParams } from "react-router-dom";
import NotFound from "./NotFound";
import HrChatbot from "./studies/HrChatbot";
import HeartTrend from "./studies/HeartTrend";
import Recommender from "./studies/Recommender";

const pages = { "hr-chatbot": HrChatbot, hearttrend: HeartTrend, "recommendation-system": Recommender };

const CaseStudy = () => {
  const { slug } = useParams();
  const Page = Object.hasOwn(pages, slug) ? pages[slug] : NotFound;
  return <Page />;
};

export default CaseStudy;
