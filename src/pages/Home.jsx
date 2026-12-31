import ScanHero from "../components/ScanHero";
import MetricStrip from "../components/MetricStrip";

const Home = ({ palette }) => (
  <>
    <ScanHero palette={palette} />
    <section className="px-5 py-20 sm:px-8 lg:px-12">
      <h2 className="mb-10 font-slab text-3xl font-extrabold sm:text-4xl">Measured on real work</h2>
      <MetricStrip keys={["reviewTime", "rfps", "wins", "corpus"]} />
    </section>
  </>
);

export default Home;
