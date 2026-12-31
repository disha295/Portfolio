import { Link } from "react-router-dom";
import SlamFlight from "../demos/code/SlamFlight";
import SedBug from "../demos/code/SedBug";
import Pipeline from "../demos/code/Pipeline";
import Algorithms from "../demos/code/Algorithms";
import CodePane from "../demos/code/CodePane";
import { chat, loader, retrieve } from "../data/snippets";

const gutter = "px-5 sm:px-8 lg:px-12";
const h2 = "max-w-4xl scroll-mt-6 font-slab text-[clamp(2rem,4.6vw,4rem)] font-extrabold leading-[1.05]";

const jumps = [["#slam", "SLAM evaluation"], ["#heart", "HeartTrend pipeline"], ["#algorithms", "Algorithms"], ["#public", "Public repos"]];

const GitHub = ({ repo, file, children }) => (
  <a href={`https://github.com/disha295/${repo}/blob/main/${file}`} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center text-[15px] font-semibold underline underline-offset-4 active:scale-[0.97]">
    {children} on GitHub
  </a>
);

const Code = () => (
  <div className="overflow-x-clip">
    <header className={`${gutter} pb-12 pt-14 lg:pt-20`}>
      <h1 className="font-slab text-[clamp(3rem,10vw,9rem)] font-extrabold leading-[0.95] tracking-tight">My code, running.</h1>
      <p className="mt-6 max-w-[60ch] text-lg">
        Poke at each one and watch the line it is on. The excerpts are copied from my files; where they are Python or shell, your browser runs a JavaScript version or a simulation.
      </p>
      <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-8">
        {jumps.map(([href, name]) => (
          <a key={href} href={href} className="flex min-h-[44px] items-center font-semibold text-accentText underline underline-offset-4">
            {name}
          </a>
        ))}
      </nav>
    </header>

    <section aria-labelledby="slam">
      <div className={`${gutter} grid gap-6 pb-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end`}>
        <h2 id="slam" className={h2}>I ran ORB-SLAM3 ten times to see if I could reproduce the paper.</h2>
        <p className="max-w-[50ch] text-lg">
          Median ATE RMSE <strong className="block font-slab text-6xl font-extrabold text-accentText sm:text-7xl">0.0330 m</strong> over 10 runs on EuRoC MH_02_easy, range 0.0249 to 0.0443. The paper reports 0.033. My OpenVINS comparison is still in progress.
        </p>
      </div>
      <SlamFlight />
      <div className={`${gutter} py-20 lg:py-28`}>
        <h3 className="max-w-3xl font-slab text-3xl font-extrabold sm:text-5xl">The bug that killed the build</h3>
        <p className="mb-10 mt-4 max-w-[60ch] text-lg">
          I meant to limit the ORB-SLAM3 build to two compiles. My <code className="font-mono">sed</code> swapped only the text before the 4, so 24 ran in about 4 GB.
        </p>
        <SedBug />
      </div>
    </section>

    <section aria-labelledby="heart" className={`${gutter} border-t-2 border-ink py-20 lg:py-28`}>
      <h2 id="heart" className={h2}>One early heartbeat is enough to set off my HRV alert.</h2>
      <p className="mb-10 mt-4 max-w-[60ch] text-lg">
        This is the core of <Link to="/work/hearttrend" className="text-accentText underline underline-offset-4">HeartTrend</Link>, one function at a time. Add the irregular beat, then move the threshold and see what breaks.
      </p>
      <Pipeline />
    </section>

    <section aria-labelledby="algorithms" className={`${gutter} bg-night py-20 text-onNight lg:py-28`}>
      <h2 id="algorithms" className={`${h2} mb-8`}>Three solutions, one line at a time.</h2>
      <Algorithms />
    </section>

    <section aria-labelledby="public" className={`${gutter} py-20 lg:py-28`}>
      <h2 id="public" className={h2}>Two repos you can read in full.</h2>
      <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <div>
          <h3 className="font-slab text-3xl font-extrabold">HR chatbot</h3>
          <p className="mt-3 max-w-[45ch] text-[17px]">Web pages and PDF chunks go into one Chroma store, embedded locally through Ollama.</p>
          <p className="mt-4 flex flex-col items-start">
            <Link to="/work/hr-chatbot" className="btn-primary">Try the demo</Link>
            <GitHub repo="AI-Chatbot-For-HR" file="chatBot.py">chatBot.py</GitHub>
          </p>
        </div>
        <CodePane files={[chat]} note="Public repo, excerpt" className="self-start" />
      </div>
      <div className="mt-20 grid gap-8 border-t border-line pt-14 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-12">
        <div className="min-w-0 lg:order-2">
          <h3 className="font-slab text-3xl font-extrabold">Recommender</h3>
          <p className="mt-3 max-w-[45ch] text-[17px]">Each product becomes one line of text, then a vector in a FAISS index. A question is matched against those vectors.</p>
          <p className="mt-4 flex flex-col items-start">
            <Link to="/work/recommendation-system" className="btn-primary">Try the demo</Link>
            <GitHub repo="Recommendation_system" file="backend/app/api/db/loader.py">loader.py</GitHub>
            <GitHub repo="Recommendation_system" file="backend/app/api/endpoints/recommendation.py">recommendation.py</GitHub>
          </p>
        </div>
        <div className="grid min-w-0 gap-6 lg:order-1">
          <CodePane files={[loader]} note="Public repo, excerpt" />
          <CodePane files={[retrieve]} note="Public repo, excerpt" />
        </div>
      </div>
    </section>
  </div>
);

export default Code;
