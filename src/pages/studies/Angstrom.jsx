import NextProject from "../../components/study/NextProject";
import DotField from "../../components/study/DotField";
import { Ink, Opening, Out, Say, Shot, Strip, Uncover, useTint } from "../../components/study/Study";
import IntervalDemo from "../../demos/IntervalDemo";
import ScopeGrid from "../../demos/ScopeGrid";
import { evidence } from "../../data/evidence";

const SITE = "https://www.angstromdesignbuild.com";

const pages = [
  ["site-ang-arc", "Townhouse renderings arranged on a curved arc under a statement of the company vision", "Townhouse renderings sit on a curved arc under an italic statement."],
  ["site-ang-values", "The values section: a teal block with a golden spiral drawing beside two headings", "A golden-spiral drawing in a teal block, set against two thin headings."],
  ["site-angp-grid", "Projects listed as photos with copper titles, followed by frequently asked questions", "Each project is a photo, a copper title and its type."],
  ["site-angs-process", "Our approach heading in serif over numbered process steps with drawings", "A serif section title in copper, then numbered steps with drawings on a warm grey panel."],
  ["ang-services-site", "Our Services heading above drawings of building facades", "A light centered heading, with drawn facades rising from the bottom edge."],
  ["ang-vdc-site", "Virtual Design and Construction page with a button to Brilliant Builders", "The same layout over a rendering, with a button through to Brilliant Builders."],
];

const Angstrom = () => {
  useTint("angstrom");
  return (
    <article>
      <Opening title={<>I designed <Out href={SITE}>Angstrom</Out> in Framer, and I build the AI behind its bids.</>}>
        <p>Angstrom is a design and construction company in Chicago. Behind the site, I build research and field tools.</p>
      </Opening>
      <Uncover className="mx-auto w-full lg:w-[86vw]">
        <img src="/media/ang-hero-site.webp" alt="Angstrom home page with the headline Building a stronger future, by elevating those who create it" width="1600" height="1000" className="block h-auto w-full" />
      </Uncover>

      <section aria-labelledby="site" className="py-24 lg:py-36">
        <Say id="site" title={<>Thin type, serif titles and <Ink>a golden spiral</Ink>.</>} className="mb-14">
          <p>These are screens from the site I designed. Drag or swipe across.</p>
        </Say>
        <Strip label="Angstrom website screens">
          {pages.map(([img, alt, note]) => <Shot key={img} img={img} alt={alt} w="1600" h="1000" note={note} />)}
        </Strip>
      </section>

      <section aria-labelledby="records" className="py-24 lg:py-36">
        <Say id="records" title={<><Ink>{evidence.corpus.value.replace("M", " million")} procurement records</Ink>, one dot for every thousand.</>} className="mb-14">
          <p>They sit in DuckDB, and a self-hosted Qwen2.5-32B on DGX Spark extracts structured fields with evidence quotes.</p>
          <p>I designed the gold-label evaluation that corrects the counts for classifier error. Cohen&rsquo;s kappa shows whether annotators agree beyond chance.</p>
        </Say>
        <div className="gutter"><DotField /></div>
      </section>

      <IntervalDemo />
      <ScopeGrid />
      <p className="gutter">
        <a href={SITE} target="_blank" rel="noreferrer" className="btn-primary">Visit angstromdesignbuild.com</a>
      </p>
      <NextProject slug="hr-chatbot" />
    </article>
  );
};

export default Angstrom;
