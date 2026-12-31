import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Live miniatures for the work index. Each one only moves while `live` is true.

const useTick = (live, ms) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setN((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [live, ms]);
  return n;
};

const Frame = ({ children, note, className = "" }) => (
  <span className={`relative block h-[clamp(14rem,32vw,27rem)] overflow-hidden bg-night text-onNight ${className}`}>
    {children}
    {note && <span className="absolute bottom-2 left-3 rounded bg-night/80 px-1.5 text-xs">{note}</span>}
  </span>
);

const Helmets = ({ live, open }) => {
  const video = useRef(null);
  useEffect(() => {
    if (live) video.current.play().catch(() => {});
    else video.current.pause();
  }, [live]);
  return (
    <Frame note="Brand film, brackets drawn for effect">
      <img src="/media/still-helmets.webp" alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-125 object-cover blur-2xl" />
      <span className="relative mx-auto block aspect-video h-full max-w-full">
        <video ref={video} src="/media/bb-prototype.mp4" poster="/media/still-helmets.webp" muted loop playsInline preload="none" aria-hidden="true" className="h-full w-full object-cover" />
        <span className="det" data-on={open} style={{ left: "14%", top: "8%", width: "72%", height: "82%" }} />
      </span>
    </Frame>
  );
};

const sites = ["ang-hero-site", "site-ang-arc", "site-angp-grid"];
const Sites = ({ live }) => {
  const i = useTick(live, 1900) % sites.length;
  return (
    <Frame>
      <span className="flex h-full w-[300%] transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${(i * 100) / 3}%)` }}>
        {sites.map((s) => (
          <img key={s} src={`/media/${s}.webp`} alt="" loading="lazy" className="h-full w-1/3 object-cover" />
        ))}
      </span>
    </Frame>
  );
};

const question = "How many vacation days do I get?";
const passages = ["Parking permits are issued by the campus office.", "Vacation leave accrues each month you work.", "Submit timesheets by the last working day."];
const Ask = ({ live, still }) => {
  const n = useTick(live, 60) % (question.length + 50);
  const typed = still ? question : question.slice(0, n);
  const found = still || n > question.length + 4;
  return (
    <Frame note="Sample text, not real HR policy">
      <span className="flex h-full flex-col justify-center gap-3 px-5 sm:px-10">
        <span className="block min-h-[2em] font-mono text-sm sm:text-xl">{typed}<span className="ml-0.5 text-accent">|</span></span>
        {passages.map((p, i) => (
          <span key={p} className="relative block px-3 py-1.5 text-sm transition-opacity duration-300 sm:text-base" style={{ opacity: found && i !== 1 ? 0.35 : 1 }}>
            {p}
            {i === 1 && <span className="det" data-on={found} style={{ inset: 0, width: "100%", height: "100%" }} />}
          </span>
        ))}
      </span>
    </Frame>
  );
};

// One heartbeat in a 200 x 100 box, repeated.
const beat = "l30 0 l8 -7 l8 7 l18 0 l6 8 l9 -48 l10 62 l7 -22 l28 0 l12 -13 l12 13 l52 0";
const trace = `M0 60 ${Array(8).fill(beat).join(" ")}`;
const Ecg = ({ live }) => {
  const path = useRef(null);
  const anim = useRef(null);
  useEffect(() => {
    anim.current = path.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-400px)" }], { duration: 2600, iterations: Infinity });
    anim.current.pause();
    return () => anim.current.cancel();
  }, []);
  useEffect(() => {
    if (live) anim.current.play();
    else anim.current.pause();
  }, [live]);
  return (
    <Frame note="Drawn trace, not real health data">
      <svg viewBox="0 0 800 100" preserveAspectRatio="xMinYMid slice" className="h-full w-full text-accent" aria-hidden="true">
        <path ref={path} d={trace} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </Frame>
  );
};

const teas = ["Relaxation Tea", "Herbal Infusion Tea", "Green Tea"];
const orders = [[0, 1, 2], [2, 0, 1], [1, 2, 0]];
const Rank = ({ live }) => {
  const order = orders[useTick(live, 1600) % orders.length];
  const rows = useRef([]);
  const last = useRef(order);
  useLayoutEffect(() => {
    rows.current.forEach((row, item) => {
      const from = last.current.indexOf(item);
      const to = order.indexOf(item);
      if (from !== to) row.animate([{ transform: `translateY(${(from - to) * 100}%)` }, { transform: "none" }], { duration: 350, easing: "ease-out" });
    });
    last.current = order;
  }, [order]);
  return (
    <Frame note="Sample data">
      <span className="flex h-full flex-col justify-center px-5 sm:px-10">
        <span className="mb-3 block font-mono text-sm text-accent">something to help me wind down</span>
        <span className="relative block h-[9rem]">
          {teas.map((name, item) => (
            <span key={name} ref={(el) => (rows.current[item] = el)} className="absolute inset-x-0 flex h-12 items-center border-b border-onNight/25 font-slab text-lg font-extrabold sm:text-2xl" style={{ top: `${order.indexOf(item) * 3}rem` }}>
              {name}
            </span>
          ))}
        </span>
      </span>
    </Frame>
  );
};

const previews = { "brilliant-builders": Helmets, angstrom: Sites, "hr-chatbot": Ask, hearttrend: Ecg, "recommendation-system": Rank };

export default previews;
