import { useEffect, useRef, useState } from "react";
import NextProject from "../../components/study/NextProject";
import useReducedMotion from "../../components/study/useReducedMotion";
import IntervalDemo from "../../demos/IntervalDemo";
import ScopeGrid from "../../demos/ScopeGrid";

const pages = [
  { name: "Arc", img: "site-ang-arc", path: "", alt: "Townhouse renderings arranged on a curved arc under a statement of the company vision", note: "Townhouse renderings sit on a curved arc under an italic statement." },
  { name: "Values", img: "site-ang-values", path: "", alt: "The values section: a teal block with a golden spiral drawing beside two headings", note: "A golden-spiral drawing in a teal block, set against two thin headings." },
  { name: "Projects", img: "site-angp-grid", path: "/project", alt: "Projects listed as photos with copper titles, followed by frequently asked questions", note: "Each project is a photo, a copper title and its type." },
  { name: "Process", img: "site-angs-process", path: "/services", alt: "Our approach heading in serif over numbered process steps with drawings", note: "A serif section title in copper, then numbered steps with drawings on a warm grey panel." },
  { name: "Services", img: "ang-services-site", path: "/services", alt: "Our Services heading above drawings of building facades", note: "A light centered heading, with drawn facades rising from the bottom edge." },
  { name: "VDC", img: "ang-vdc-site", path: "/services/virtual-design-and-construction", alt: "Virtual Design and Construction page with a button to Brilliant Builders", note: "The same layout over a rendering, with a button through to Brilliant Builders." },
];
const HOST = "angstromdesignbuild.com";

const Chrome = ({ path, children, className = "" }) => (
  <figure className={`overflow-hidden border border-line bg-paper shadow-2xl shadow-ink/10 ${className}`}>
    <figcaption className="flex h-9 items-center gap-1.5 border-b border-line px-3 font-mono text-xs text-stone">
      <span aria-hidden="true" className="mr-2 flex gap-1.5">
        {[0, 1, 2].map((i) => <span key={i} className="h-2.5 w-2.5 rounded-full bg-line" />)}
      </span>
      <span className="min-w-0 truncate" data-testid="url">{HOST}{path}</span>
    </figcaption>
    {children}
  </figure>
);

const SiteWalk = () => {
  const track = useRef(null);
  const [at, setAt] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      const r = track.current.getBoundingClientRect();
      if (!r.height) return; // hidden below lg
      const done = -r.top / (r.height - innerHeight);
      setAt(Math.min(pages.length - 1, Math.max(0, Math.floor(done * pages.length))));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, []);

  const jump = (i) => {
    const r = track.current.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + ((i + 0.5) / pages.length) * (r.height - innerHeight), behavior: reduced ? "auto" : "smooth" });
  };

  const heading = (
    <h2 className="font-sans text-3xl font-light leading-tight sm:text-4xl">
      Thin type, serif titles and a golden spiral: the site I designed in Framer.
    </h2>
  );

  return (
    <section aria-label="Walk through the website" className="border-t border-line">
      <div ref={track} className="hidden lg:block" style={{ height: `${pages.length * 60 + 40}vh` }}>
        <div className="sticky top-0 grid h-screen grid-cols-[1fr_2.6fr] items-center gap-12 px-12">
          <div>
            {heading}
            <ol className="mt-8">
              {pages.map((p, i) => (
                <li key={p.name} className="border-t border-line">
                  <button
                    type="button"
                    onClick={() => jump(i)}
                    aria-current={at === i ? "step" : undefined}
                    className={`flex min-h-[44px] w-full items-center gap-3 text-left text-lg font-light transition-[padding,color] duration-200 active:scale-[0.97] motion-reduce:transition-none ${at === i ? "pl-3 text-accentText" : "text-stone hover:text-ink"}`}
                  >
                    <span aria-hidden="true" className={`h-px bg-current transition-all duration-200 ${at === i ? "w-10" : "w-3"}`} />
                    {p.name}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="mx-auto w-full" style={{ maxWidth: "calc((100vh - 11rem) * 1.6)" }}>
            <Chrome path={pages[at].path}>
              <div className="relative aspect-[8/5]">
                {pages.map((p, i) => (
                  <img
                    key={p.img}
                    src={`/media/${p.img}.webp`}
                    alt={p.alt}
                    aria-hidden={at !== i}
                    width="1600"
                    height="1000"
                    className={`absolute inset-0 h-full w-full transition-[clip-path] duration-300 ease-out motion-reduce:transition-none ${i <= at ? "[clip-path:inset(0)]" : "[clip-path:inset(100%_0_0_0)]"}`}
                  />
                ))}
              </div>
            </Chrome>
            <p className="mt-4 min-h-[3rem] text-[17px] text-stone" aria-live="polite">{pages[at].note}</p>
          </div>
        </div>
      </div>

      <div className="py-16 lg:hidden">
        <div className="px-5 sm:px-8">{heading}<p className="mt-4 text-[15px] text-stone">Swipe through seven views.</p></div>
        <ul tabIndex={0} aria-label="Website views" className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 sm:scroll-px-8 sm:px-8">
          {pages.map((p) => (
            <li key={p.img} className="w-[85%] shrink-0 snap-start sm:w-[70%]">
              <Chrome path={p.path}>
                <img src={`/media/${p.img}.webp`} alt={p.alt} width="1600" height="1000" loading="lazy" className="block h-auto w-full" />
              </Chrome>
              <p className="mt-3 text-[17px] leading-relaxed text-stone"><span className="text-ink">{p.name}.</span> {p.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

// Angstrom's brand colors, used only for this band
const band = {
  backgroundImage:
    "linear-gradient(104deg, #fff 0%, rgb(190,238,236) 16%, rgba(14,122,128,0.34) 30%, rgb(214,252,250) 42%, #fff 52%, rgb(190,238,236) 66%, rgba(14,122,128,0.28) 80%, rgb(214,252,250) 90%, #fff 100%)",
  backgroundSize: "200% 100%",
  backgroundColor: "#fff",
};

const Angstrom = () => (
  <article>
    <style>{`.ang-band{animation:ang-drift 16s ease-in-out infinite alternate}@keyframes ang-drift{from{background-position:0% 0}to{background-position:100% 0}}@media (prefers-reduced-motion:reduce){.ang-band{animation:none}}`}</style>
    <header>
      {/* fixed light band, so its text is fixed dark teal in every theme */}
      <div className="ang-band px-5 pb-32 pt-6 text-[rgb(10,88,93)] sm:px-8 lg:px-12 lg:pb-56 lg:pt-6" style={band}>
        <h1>
          <span className="sr-only">Angstrom</span>
          <svg viewBox="0 0 1000 220" aria-hidden="true" className="block w-full fill-current">
            <text x="0" y="170" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="214" fontWeight="200" className="font-sans">Angstrom</text>
          </svg>
        </h1>
        <div className="mt-6 grid items-end gap-6 border-t border-current pt-6 lg:mt-4 lg:grid-cols-[1.618fr_1fr]">
          <p className="max-w-[30ch] font-sans text-2xl font-light leading-snug sm:text-4xl">
            I design the company&apos;s website and build the AI behind its bids.
          </p>
          <div>
            <p className="max-w-[40ch] text-[17px] leading-relaxed">Designed in Framer. Behind it, I build research and field tools.</p>
            <a
              href={`https://www.${HOST}`}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-[48px] items-center border border-current px-5 text-[15px] transition hover:bg-white/70 active:scale-[0.97]"
            >
              Visit {HOST}
            </a>
          </div>
        </div>
      </div>
      <Chrome path="" className="relative mx-5 -mt-20 sm:mx-8 lg:ml-[19%] lg:mr-12 lg:-mt-40">
        <img src="/media/ang-hero-site.webp" alt="Angstrom home page with the headline Building a stronger future, by elevating those who create it" width="1600" height="1000" className="block h-auto w-full" />
      </Chrome>
      <div className="h-16 lg:h-28" />
    </header>

    <SiteWalk />
    <IntervalDemo />
    <ScopeGrid />
    <NextProject to="/work/hr-chatbot" title="HR Chatbot" light />
  </article>
);

export default Angstrom;
