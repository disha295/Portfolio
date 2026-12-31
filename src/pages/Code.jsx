import { Link } from "react-router-dom";
import SlamFlight from "../demos/code/SlamFlight";
import SedBug from "../demos/code/SedBug";
import Pipeline from "../demos/code/Pipeline";
import Algorithms from "../demos/code/Algorithms";
import CodePane from "../demos/code/CodePane";
import useHashJump from "../components/study/useHashJump";
import { chat, loader, retrieve } from "../data/snippets";

const h2 = "scroll-mt-4 text-big";
const text = "mt-4 max-w-[62ch]";

const jumps = [["#heart", "Heart signal code"], ["#algorithms", "Algorithms"], ["#public", "Public repos"], ["#slam", "SLAM evaluation"]];

const GitHub = ({ repo, file, children }) => (
  <a href={`https://github.com/disha295/${repo}/blob/main/${file}`} target="_blank" rel="noreferrer" className="tl">
    {children} on GitHub
  </a>
);

const Code = () => {
  useHashJump();
  return (
  <div className="overflow-x-clip">
    <header className="gutter pb-4 pt-10 lg:pt-14">
      <h1 className="text-name">Code</h1>
      <p className={text}>
        Poke at each one and watch the line it is on. The excerpts are copied from my files; where they are Python or shell, your browser runs a JavaScript version or a simulation.
      </p>
      <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-x-7">
        {jumps.map(([href, name]) => (
          <a key={href} href={href} className="tl">{name}</a>
        ))}
      </nav>
    </header>

    <section aria-labelledby="heart" className="gutter py-16 lg:py-20">
      <h2 id="heart" className={h2}>Heart signal code</h2>
      <p className={`${text} mb-10`}>
        One early heartbeat is enough to set off my HRV alert. This is the core of <Link to="/work/hearttrend" className="name">HeartTrend</Link>, one function at a time. Add the irregular beat, then move the threshold and see what breaks.
      </p>
      <Pipeline />
    </section>

    <section aria-labelledby="algorithms" className="gutter py-16 lg:py-20">
      <h2 id="algorithms" className={`${h2} mb-8`}>Algorithms</h2>
      <Algorithms />
    </section>

    <section aria-labelledby="public" className="gutter py-16 lg:py-20">
      <h2 id="public" className={h2}>Public repos</h2>
      <p className={text}>Two of my repos you can read in full.</p>
      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <div>
          <h3 className="text-sub">HR chatbot</h3>
          <p className="mt-2 max-w-[45ch]">Web pages and PDF chunks go into one Chroma store, embedded locally through Ollama.</p>
          <p className="mt-4 flex flex-col items-start">
            <Link to="/work/hr-chatbot" className="tl">Try the demo</Link>
            <GitHub repo="AI-Chatbot-For-HR" file="chatBot.py">chatBot.py</GitHub>
          </p>
        </div>
        <CodePane files={[chat]} note="Public repo, excerpt" className="self-start" />
      </div>
      <div className="mt-16 grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <div className="min-w-0">
          <h3 className="text-sub">Recommender</h3>
          <p className="mt-2 max-w-[45ch]">Each product becomes one line of text, then a vector in a FAISS index. A question is matched against those vectors.</p>
          <p className="mt-4 flex flex-col items-start">
            <Link to="/work/recommendation-system" className="tl">Try the demo</Link>
            <GitHub repo="Recommendation_system" file="backend/app/api/db/loader.py">loader.py</GitHub>
            <GitHub repo="Recommendation_system" file="backend/app/api/endpoints/recommendation.py">recommendation.py</GitHub>
          </p>
        </div>
        <div className="grid min-w-0 gap-8">
          <CodePane files={[loader]} note="Public repo, excerpt" />
          <CodePane files={[retrieve]} note="Public repo, excerpt" />
        </div>
      </div>
    </section>

    <section aria-labelledby="slam" className="gutter py-16 lg:py-20">
      <h2 id="slam" className={h2}>SLAM evaluation</h2>
      <p className={text}>
        I ran ORB-SLAM3 ten times to see if I could reproduce the paper. Median ATE RMSE <strong className="font-semibold">0.0330 m</strong> over 10 runs on EuRoC MH_02_easy, range 0.0249 to 0.0443. The paper reports 0.033.
      </p>
      <p className="mb-8 mt-3 max-w-[62ch] text-stone">My OpenVINS comparison is still in progress.</p>
      <SlamFlight />
      <h3 id="sed" className="mt-20 scroll-mt-4 text-sub">One sed command crashed my build</h3>
      <p className="mb-8 mt-2 max-w-[62ch] text-stone">
        I meant to limit the ORB-SLAM3 build to two compiles. My <code className="font-mono text-label">sed</code> swapped only the text before the 4, so 24 ran in about 4 GB.
      </p>
      <SedBug />
    </section>
  </div>
  );
};

export default Code;
