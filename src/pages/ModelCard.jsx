import Opening from "../components/card/Opening";
import Timeline from "../components/card/Timeline";
import Capabilities from "../components/card/Capabilities";
import DogClip from "../components/card/DogClip";
import useHashJump from "../components/study/useHashJump";
import RagDemo from "../demos/RagDemo";

const jumps = [["work-history", "Experience"], ["ask", "Ask a question"], ["skills", "Skills"], ["papers", "Papers"], ["limits", "Where I fall short"]];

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
  <section id={id} aria-labelledby={`${id}-h`} className="gutter scroll-mt-0 py-16 lg:py-20">
    <h2 id={`${id}-h`} className="mb-8 text-big">{title}</h2>
    {children}
  </section>
);

const ModelCard = () => {
  useHashJump();
  return (
    <div>
      <Opening
        links={
          <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-x-7">
            {jumps.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="tl">{label}</a>
            ))}
          </nav>
        }
      />

      <Section id="work-history" title="Experience">
        <Timeline />
      </Section>

      <div id="ask" className="scroll-mt-0 py-16 lg:py-20">
        <RagDemo />
      </div>

      <Section id="skills" title="Skills">
        <Capabilities />
      </Section>

      <Section id="papers" title="Papers">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
          <ol>
            {papers.map(([authors, title, venue, url]) => (
              <li key={title} className="border-t border-line py-5 first:border-t-0 first:pt-0">
                <a href={url} target="_blank" rel="noreferrer" className="tl font-semibold">{title}</a>
                <p className="max-w-[62ch] text-stone">{authors} {venue}</p>
              </li>
            ))}
          </ol>
          <img src="/media/disha-7.webp" alt="Disha posing with arms out inside a large round green alcove" width="900" height="954" loading="lazy" className="h-auto w-full max-w-[20rem] rounded-xl" />
        </div>
      </Section>

      <section id="limits" aria-labelledby="limits-h" className="gutter grid scroll-mt-0 items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div>
          <h2 id="limits-h" className="mb-6 text-big">Where I fall short</h2>
          <ul className="max-w-[62ch]">
            {limitations.map((t) => <li key={t} className="border-t border-line py-4 first:border-t-0">{t}</li>)}
          </ul>
        </div>
        <DogClip className="aspect-video h-auto rounded-xl" />
      </section>
    </div>
  );
};

export default ModelCard;
