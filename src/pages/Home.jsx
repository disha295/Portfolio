import { Link } from "react-router-dom";
import Sentence from "../components/home/Sentence";
import About from "../components/home/About";
import "../components/home/home.css";

const Home = () => (
  <>
    <Sentence />
    <section className="gutter py-24 lg:py-40">
      <h2 className="max-w-[22ch] text-big text-stone">
        You can <Link className="name" to="/code">watch my code run</Link>, <Link className="name" to="/about#ask">ask my work a question</Link>, or{" "}
        <Link className="name" to="/match">check me against your job</Link>.
      </h2>
    </section>
    <About />
  </>
);

export default Home;
