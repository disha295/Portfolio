import ProjectPage from "../../components/study/ProjectPage";
import { Block, Shot, Strip, soft } from "../../components/study/Study";
import IntervalDemo from "../../demos/IntervalDemo";
import ScopeGrid, { RfiBar } from "../../demos/ScopeGrid";
import { evidence } from "../../data/evidence";

const pages = [
  ["site-ang-arc", "Townhouse renderings arranged on a curved arc under a statement of the company vision", "Townhouse renderings sit on a curved arc under an italic statement."],
  ["site-ang-values", "The values section: a teal block with a golden spiral drawing beside two headings", "A golden-spiral drawing in a teal block, set against two thin headings."],
  ["site-angp-grid", "Projects listed as photos with copper titles, followed by frequently asked questions", "Each project is a photo, a copper title and its type."],
  ["site-angs-process", "Our approach heading in serif over numbered process steps with drawings", "A serif section title in copper, then numbered steps with drawings on a warm grey panel."],
  ["ang-services-site", "Our Services heading above drawings of building facades", "A light centered heading, with drawn facades rising from the bottom edge."],
  ["ang-vdc-site", "Virtual Design and Construction page with a button to Brilliant Builders", "The same layout over a rendering, with a button through to Brilliant Builders."],
];

const parts = {
  design: {
    title: "I designed the website in Framer.",
    line: "Home, projects, services and team pages. Drag or swipe across.",
    body: (
      <>
        <div className="gutter mb-8">
          <img src="/media/ang-hero-site.webp" alt="Angstrom home page with the headline Building a stronger future, by elevating those who create it" width="1600" height="1000" className={`block h-auto w-full max-w-[64rem] ${soft}`} />
        </div>
        <Strip label="Angstrom website screens">
          {pages.map(([img, alt, note]) => <Shot key={img} img={img} alt={alt} w="1600" h="1000" note={note} />)}
        </Strip>
      </>
    ),
  },
  code: {
    title: "I built the field tracker.",
    line: "Next.js, Node.js, React Native, Docker and PostgreSQL.",
    body: <ScopeGrid />,
  },
  ai: {
    title: "I put an LLM on 1.3M records.",
    line: "Self-hosted Qwen2.5-32B pulls out structured fields, checked against hand-labelled examples.",
    body: (
      <>
        <Block title="Procurement records">
          <p>
            {evidence.corpus.value.replace("M", " million")} procurement records sit in DuckDB, and Qwen2.5-32B on DGX Spark extracts the fields with evidence quotes. I designed the gold-label evaluation that corrects the counts for classifier error. Cohen&rsquo;s kappa shows whether annotators agree beyond chance.
          </p>
        </Block>
        <IntervalDemo />
      </>
    ),
  },
  result: {
    title: "RFI turnaround went from 3 to 4 days to under an hour.",
    line: "Here is the same change drawn to scale.",
    body: <RfiBar />,
  },
};

const Angstrom = () => (
  <ProjectPage slug="angstrom" name="Angstrom" line="The website and the tools behind a Chicago design and construction company." parts={parts} />
);

export default Angstrom;
