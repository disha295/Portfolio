import BrowserFrame from "../../components/BrowserFrame";
import MetricStrip from "../../components/MetricStrip";
import HowItWorks from "../../components/study/HowItWorks";
import LoopVideo from "../../components/study/LoopVideo";
import NextProject from "../../components/study/NextProject";
import TryIt from "../../components/study/TryIt";
import { evidence } from "../../data/evidence";

const wrap = "px-5 py-16 sm:px-8 lg:px-12 lg:py-24";
const h2 = "font-slab text-3xl font-extrabold sm:text-5xl";
const body = "max-w-[65ch] text-[17px] leading-relaxed text-stone";

const ways = [
  {
    title: "Stop, set up, scan, repeat",
    img: "bb-photo-traditional-scanner",
    alt: "A person in a safety vest next to a scanner mounted on a tripod in an office corridor",
    points: ["A tripod and a setup at every scan position", "Data processed back at the office", "Reports days later", "Lost time between finding a problem and fixing it"],
  },
  {
    title: "Just walk",
    img: "bb-photo-corridor-walk",
    alt: "A person wearing the helmet and a safety vest walking down a corridor",
    points: ["The helmet captures the site as you move", "The AI engine processes it on the spot", "Takeoffs and reports before you leave the room", "Decisions made on site, while they still count"],
  },
];

const decisions = [
  {
    title: "A self-hosted RAG pipeline for reading RFPs",
    text: `I built it on Llama 3, FAISS and BAAI/bge-small-en, all self-hosted, then moved inference to NVIDIA DGX Spark. The pipeline has run across ${evidence.rfps.value} RFPs with ${evidence.reviewTime.value} less review time.`,
  },
  {
    title: "RetinaNet over YOLO",
    text: "For the construction safety detector I chose RetinaNet with ResNet-50 and FPN. The reason was how it trades off on class imbalance and on objects at very different scales.",
  },
  {
    title: "ORB-SLAM and GTSAM on a Jetson Nano",
    text: "The wearable had strict compute limits. I built the real-time SLAM pipeline to fit inside them and reconstruct a live point cloud on the device.",
  },
  {
    title: "Claude Code for scaffolding, me for architecture",
    text: "I used Claude Code for agent-driven scaffolding and prompt iteration. I kept ownership of the architecture and the review.",
  },
];

const shots = [
  { img: "bb-hero-site", url: "brilliantbuilder.io", alt: "Home page headline reading Wear the future of construction", text: "A heavy slab headline with one gradient word, centered on a mostly white page." },
  { img: "bb-steps-site", url: "brilliantbuilder.io", alt: "How it works section with step text beside a dark panel showing a cross-verification table", text: "The how it works story scrolls: step text on the left, a dark product panel on the right." },
  { img: "bb-pilot-site", url: "brilliantbuilder.io", alt: "Pilot program page headline reading One floor. Thirty days. Your numbers.", text: "The pilot page opens on a dark crane photo and goes on to a time savings estimator." },
];

const BrilliantBuilders = () => (
  <article>
    <header className={`bg-night text-onNight ${wrap}`}>
      <div className="grid items-center gap-10 lg:grid-cols-[2fr_3fr]">
        <div>
          <h1 className="font-slab text-5xl font-extrabold sm:text-6xl xl:text-7xl">
            Brilliant <span className="text-gradient">Builders</span>
          </h1>
          <p className="mt-6 max-w-[55ch] text-lg leading-relaxed">
            A smart helmet and AI engine that reads the contract, scans the site in 3D, and checks what was built against what was asked for.
          </p>
          <p className="mt-4 max-w-[55ch] font-semibold">My role: I built the AI pipeline, and I designed and coded the website.</p>
          <a href="https://brilliantbuilder.io" target="_blank" rel="noreferrer" className="btn-primary mt-8">Visit brilliantbuilder.io</a>
        </div>
        <LoopVideo src="/media/bb-prototype.mp4" poster="/media/bb-photo-helmet-closeup.webp" label="Brilliant Builders prototype footage" />
      </div>
    </header>

    <section className={wrap} aria-labelledby="problem">
      <h2 id="problem" className={h2}>The problem</h2>
      <div className="mt-10 grid gap-12 md:grid-cols-2 md:gap-0">
        {ways.map((w, i) => (
          <div key={w.title} className={i ? "md:border-l-2 md:border-ink md:pl-8" : "md:pr-8"}>
            <img src={`/media/${w.img}.webp`} alt={w.alt} loading="lazy" width="1000" height="600" className="aspect-[16/10] w-full rounded-lg object-cover" />
            <h3 className={`mt-5 font-slab text-2xl font-extrabold sm:text-3xl ${i ? "text-ink" : "text-stone"}`}>{w.title}</h3>
            <ul className="mt-3">
              {w.points.map((p) => <li key={p} className="border-t border-line py-3 text-[17px] text-stone">{p}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>

    <section className={`border-t border-line ${wrap} !pb-0`} aria-labelledby="how">
      <h2 id="how" className={h2}>How it works</h2>
      <HowItWorks />
    </section>

    <section className={`border-t border-line ${wrap}`} aria-labelledby="try">
      <h2 id="try" className={h2}>Try it</h2>
      <p className={`mt-4 ${body}`}>Change what the scan counted and watch the check against the contract.</p>
      <TryIt />
    </section>

    <section className={`border-t border-line ${wrap}`} aria-labelledby="decisions">
      <h2 id="decisions" className={h2}>Decisions I made</h2>
      <div className="mt-10">
        {decisions.map((d) => (
          <div key={d.title} className="grid gap-3 border-t-2 border-ink py-7 lg:grid-cols-2 lg:gap-12">
            <h3 className="font-slab text-2xl font-extrabold">{d.title}</h3>
            <p className={body}>{d.text}</p>
          </div>
        ))}
      </div>
    </section>

    <section className={`border-t border-line ${wrap}`} aria-labelledby="results">
      <h2 id="results" className={`${h2} mb-10`}>Results</h2>
      <MetricStrip keys={["reviewTime", "rfps", "wins", "classes", "map", "slam"]} />
      <p className={`mt-10 ${body}`}>
        mAP@0.5 is the average precision across all object classes, where a detection counts as correct only if its box overlaps the real object&apos;s box by at least half.
      </p>
    </section>

    <section className={`border-t border-line ${wrap}`} aria-labelledby="site">
      <h2 id="site" className={h2}>Designing the site</h2>
      <p className={`mt-4 ${body}`}>I designed and coded brilliantbuilder.io.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        {shots.map((s, i) => (
          <div key={s.img} className={i === 0 ? "lg:col-span-2 lg:max-w-5xl" : ""}>
            <BrowserFrame src={`/media/${s.img}.webp`} alt={s.alt} url={s.url} />
            <p className={`mt-3 ${body}`}>{s.text}</p>
          </div>
        ))}
      </div>
    </section>

    <section className={`bg-night text-onNight ${wrap}`} aria-labelledby="film">
      <h2 id="film" className={h2}>The film</h2>
      <p className="mt-4 max-w-[65ch] text-[17px]">Brilliant Builders was presented at Chicago Build Expo.</p>
      <video controls preload="none" playsInline poster="/media/bb-film-room-scan.webp" src="/media/bb-film.mp4" aria-label="Brilliant Builders film" className="mt-8 aspect-video w-full max-w-5xl rounded-lg" />
    </section>

    <NextProject to="/work/angstrom" title="Angstrom Design + Build" />
  </article>
);

export default BrilliantBuilders;
