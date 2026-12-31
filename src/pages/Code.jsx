import { Link } from "react-router-dom";
import SlamFlight from "../demos/code/SlamFlight";
import SedBug from "../demos/code/SedBug";
import Pipeline from "../demos/code/Pipeline";
import Algorithms from "../demos/code/Algorithms";
import CodePane from "../demos/code/CodePane";
import { chat, loader, retrieve } from "../data/snippets";

const h2 = "max-w-[22ch] scroll-mt-8 text-big text-stone";
const text = "mt-8 max-w-[62ch]";
const em = "text-ink";

const jumps = [["#slam", "SLAM evaluation"], ["#heart", "HeartTrend pipeline"], ["#algorithms", "Algorithms"], ["#public", "Public repos"]];

const GitHub = ({ repo, file, children }) => (
  <a href={`https://github.com/disha295/${repo}/blob/main/${file}`} target="_blank" rel="noreferrer" className="tl">
    {children} on GitHub
  </a>
);

const Code = () => (
  <div className="overflow-x-clip">
    <header className="gutter pb-16 pt-16 lg:pb-20 lg:pt-20">
      <h1 className="max-w-[20ch] text-big text-stone">
        Here is <span className={em}>my code</span>, running.
      </h1>
      <p className={text}>
        Poke at each one and watch the line it is on. The excerpts are copied from my files; where they are Python or shell, your browser runs a JavaScript version or a simulation.
      </p>
      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-8">
        {jumps.map(([href, name]) => (
          <a key={href} href={href} className="tl">{name}</a>
        ))}
      </nav>
    </header>

    <section aria-labelledby="slam">
      <div className="gutter pb-10">
        <h2 id="slam" className={h2}>
          I ran <span className={em}>ORB-SLAM3</span> ten times to see if I could reproduce the paper.
        </h2>
        <p className={text}>
          Median ATE RMSE <strong className="font-semibold">0.0330 m</strong> over 10 runs on EuRoC MH_02_easy, range 0.0249 to 0.0443. The paper reports 0.033.
        </p>
        <p className="mt-4 max-w-[62ch] text-stone">My OpenVINS comparison is still in progress.</p>
      </div>
      <SlamFlight />
      <div className="gutter py-16 lg:py-20">
        <h3 className="max-w-[22ch] text-big text-stone">
          One <span className={em}>sed command</span> killed my build.
        </h3>
        <p className={`${text} mb-10`}>
          I meant to limit the ORB-SLAM3 build to two compiles. My <code className="font-mono text-label">sed</code> swapped only the text before the 4, so 24 ran in about 4 GB.
        </p>
        <SedBug />
      </div>
    </section>

    <section aria-labelledby="heart" className="gutter py-16 lg:py-20">
      <h2 id="heart" className={h2}>
        One early heartbeat is enough to set off <span className={em}>my HRV alert</span>.
      </h2>
      <p className={`${text} mb-10`}>
        This is the core of <Link to="/work/hearttrend" className="name">HeartTrend</Link>, one function at a time. Add the irregular beat, then move the threshold and see what breaks.
      </p>
      <Pipeline />
    </section>

    <section aria-labelledby="algorithms" className="gutter py-16 lg:py-20">
      <h2 id="algorithms" className={`${h2} mb-10`}>
        I step through <span className={em}>three solutions</span>, one line at a time.
      </h2>
      <Algorithms />
    </section>

    <section aria-labelledby="public" className="gutter py-16 lg:py-20">
      <h2 id="public" className={h2}>
        You can read <span className={em}>two of my repos</span> in full.
      </h2>
      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <div>
          <h3 className="font-semibold">HR chatbot</h3>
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
          <h3 className="font-semibold">Recommender</h3>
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
  </div>
);

export default Code;
