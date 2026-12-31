import ScanHero from "../components/ScanHero";
import MetricStrip from "../components/MetricStrip";
import SelectedWork from "../components/home/SelectedWork";
import MatchInvite from "../components/home/MatchInvite";

const Home = ({ palette }) => (
  <>
    <ScanHero palette={palette} />
    <section className="px-5 py-20 sm:px-8 lg:px-12">
      <h2 className="mb-10 font-slab text-3xl font-extrabold sm:text-4xl">Measured on real work</h2>
      <MetricStrip keys={["reviewTime", "rfps", "wins", "corpus"]} />
    </section>
    <SelectedWork />
    <MatchInvite />
    <section className="px-5 py-24 text-center sm:px-8 lg:px-12">
      <h2 className="mx-auto max-w-2xl font-slab text-3xl font-extrabold sm:text-4xl">Hiring an AI engineer who designs?</h2>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
        <a href="mailto:dishetiya@gmail.com" className="btn-primary">Email me</a>
        <a href="/doc/DishaShetiya-Resume.pdf" target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-8">
          Read my resume
        </a>
      </div>
    </section>
  </>
);

export default Home;
