import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import Opening from "../components/card/Opening";
import Timeline from "../components/card/Timeline";
import Capabilities from "../components/card/Capabilities";
import DogClip from "../components/card/DogClip";
import RagDemo from "../demos/RagDemo";
import { evidence } from "../data/evidence";

const jumps = [["ask", "Ask a question"], ["work-history", "Where I worked"], ["measured", "What I measured"], ["skills", "Skills"], ["limits", "Where I fall short"], ["papers", "Papers"]];

const limitations = [
  "Performance drops when a dog enters the room.",
  "Cold start is slow before coffee.",
  "Will rerun Harry Potter with no new information expected. Mountain trails can also cause downtime.",
];

const papers = [
  [
    "Disha Shetiya, Pranita Davankar, Parnesh Adawadkar, Kajal Patil (Jan.–Feb. 2021).",
    "Smart Refrigerator for Fruit Classification",
    "IOSR Journal of Computer Engineering (IOSR-JCE), Volume 23, Issue 1, Ser. I, pp. 07–13.",
    "https://www.iosrjournals.org/iosr-jce/papers/Vol23-issue1/Series-1/B2301010713.pdf",
  ],
  [
    "Disha Shetiya, Pranita Davankar (Jul.–Aug. 2021).",
    "Attendance system with mask detection",
    "IOSR Journal of Computer Engineering (IOSR-JCE), Volume 23, Issue 4, Ser. I, pp. 16–21.",
    "https://www.iosrjournals.org/iosr-jce/papers/Vol23-issue4/Ser-1/C2304011621.pdf",
  ],
];

const Section = ({ id, title, children }) => (
  <section id={id} aria-labelledby={`${id}-h`} className="gutter scroll-mt-4 py-16 lg:py-20">
    <h2 id={`${id}-h`} className="mb-10 max-w-[22ch] text-big text-stone">{title}</h2>
    {children}
  </section>
);

// A measured figure inside a sentence, linked to the project page that shows it
const Figure = ({ id, to }) => <Link to={to} className="name">{evidence[id].value}</Link>;

const ModelCard = () => {
  const { hash } = useLocation();
  // The page is lazy loaded and the app scrolls to the top on arrival, so jump after both
  useEffect(() => {
    if (!hash) return;
    let live = true;
    const jump = () => live && document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    const timer = setTimeout(() => {
      jump();
      document.fonts.ready.then(() => requestAnimationFrame(jump));
    }, 60);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [hash]);

  return (
    <div>
      <Opening
        links={
          <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-7">
            {jumps.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="tl">{label}</a>
            ))}
          </nav>
        }
      />

      <div id="ask" className="scroll-mt-4">
        <RagDemo />
      </div>

      <Section id="work-history" title={<>I have been <span className="text-ink">studying and building</span> since 2019.</>}>
        <Timeline />
      </Section>

      <section id="measured" aria-labelledby="measured-h" className="gutter scroll-mt-4 py-16 lg:py-20">
        <h2 id="measured-h" className="max-w-[30ch] text-big text-stone">
          My pipeline cut RFP review time by <Figure id="reviewTime" to="/work/brilliant-builders" /> across <Figure id="rfps" to="/work/brilliant-builders" /> RFPs. I also work with <Figure id="corpus" to="/work/angstrom" /> procurement records, and led model selection for <Figure id="classes" to="/work/brilliant-builders" /> construction classes.
        </h2>
        <p className="mt-6 text-stone">From my resume.</p>
      </section>

      <Section id="skills" title={<>You can pick <span className="text-ink">a skill</span> and see where I shipped it.</>}>
        <Capabilities />
      </Section>

      <section id="limits" aria-labelledby="limits-h" className="gutter grid scroll-mt-4 items-center gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_60vw] lg:gap-12 lg:py-20">
        <div>
          <h2 id="limits-h" className="mb-8 max-w-[22ch] text-big text-stone">This is where <span className="text-ink">I fall short</span>.</h2>
          <ul className="max-w-[62ch]">
            {limitations.map((t) => <li key={t} className="border-t border-line py-4">{t}</li>)}
          </ul>
        </div>
        <DogClip className="aspect-video h-auto" />
      </section>

      <Section id="papers" title={<>I co-wrote <span className="text-ink">two papers</span>, both in 2021.</>}>
        <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <ol>
            {papers.map(([authors, title, venue, url]) => (
              <li key={title} className="border-t border-line py-6">
                <a href={url} target="_blank" rel="noreferrer" className="tl font-semibold">{title}</a>
                <p className="max-w-[62ch] text-stone">{authors} {venue}</p>
              </li>
            ))}
          </ol>
          <img src="/media/disha-7.webp" alt="Disha posing with arms out inside a large round green alcove" width="900" height="954" loading="lazy" className="ml-auto h-auto w-3/4 lg:w-full" />
        </div>
      </Section>
    </div>
  );
};

export default ModelCard;
