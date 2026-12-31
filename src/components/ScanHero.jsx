import { Component, lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { roomObjects } from "../data/room";

const ScanRoom = lazy(() => import("../scan/ScanRoom"));
const SEEN = "scan-seen";
const TALL = "(max-width: 1023px)";

const wasSeen = () => {
  try {
    return sessionStorage.getItem(SEEN) === "1";
  } catch {
    return false;
  }
};

// If the 3D chunk fails to load, the hero still works as plain text and links.
class Guard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const PlainLinks = () => (
  <ul className="absolute inset-x-5 top-24 z-10 flex flex-wrap gap-3 lg:inset-x-auto lg:right-10 lg:top-1/3 lg:w-1/3">
    {roomObjects.map((o) => (
      <li key={o.id}>
        <Link to={o.to} className="btn-ghost">{o.label}</Link>
      </li>
    ))}
  </ul>
);

const ScanHero = ({ palette }) => {
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [portrait, setPortrait] = useState(() => window.matchMedia(TALL).matches);
  const [skipIntro, setSkipIntro] = useState(wasSeen);
  const [runId, setRunId] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(TALL);
    const update = () => setPortrait(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const onDone = useCallback(() => {
    setDone(true);
    try {
      sessionStorage.setItem(SEEN, "1");
    } catch {
      // Private browsing: the intro just plays again next time
    }
  }, []);
  const onFail = useCallback(() => setFailed(true), []);
  const rescan = () => {
    setSkipIntro(false);
    setPaused(false);
    setDone(false);
    setRunId((n) => n + 1);
  };

  return (
    <section className="relative h-[100svh] min-h-[640px] overflow-hidden bg-night text-onNight">
      {failed ? (
        <PlainLinks />
      ) : (
        <Guard fallback={<PlainLinks />}>
          <Suspense fallback={null}>
            <ScanRoom palette={palette} still={still} portrait={portrait} paused={paused} runId={runId} skipIntro={skipIntro} onDone={onDone} onFail={onFail} />
          </Suspense>
        </Guard>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-night to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-night/80 via-35% to-transparent to-60% lg:bg-gradient-to-r lg:via-night/70 lg:via-30% lg:to-55%" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-20 sm:px-8 lg:inset-y-0 lg:right-auto lg:flex lg:w-[46%] lg:flex-col lg:justify-center lg:pb-0 lg:pl-12">
        <p className="text-base font-semibold sm:text-lg">
          Disha Shetiya <span className="font-normal text-onNight/80">AI engineer who designs</span>
        </p>
        <h1 className="mt-3 font-slab text-[2.5rem] font-extrabold leading-[1.05] sm:text-6xl xl:text-7xl">
          I build AI that <span className="text-gradient">reads, sees and ships.</span>
        </h1>
        <div className="pointer-events-auto mt-6 flex flex-wrap gap-3 lg:mt-9">
          <Link to="/match" className="btn-primary">Check me against your job</Link>
          <Link to="/work" className="btn-ghost">Just show me the work</Link>
        </div>
      </div>

      {!failed && !still && (
        <div className="absolute bottom-5 right-5 z-20 flex gap-2 font-mono text-xs sm:right-8">
          {done && (
            <button type="button" onClick={rescan} className="min-h-[40px] rounded-full bg-night/70 px-4 text-onNight/80 hover:text-onNight">
              Scan again
            </button>
          )}
          <button type="button" onClick={() => setPaused((p) => !p)} className="min-h-[40px] rounded-full bg-night/70 px-4 text-onNight/80 hover:text-onNight">
            {paused ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      )}
    </section>
  );
};

export default ScanHero;
