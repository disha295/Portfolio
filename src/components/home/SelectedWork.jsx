import { Link } from "react-router-dom";
import projects from "../../data/projects";
import { evidence } from "../../data/evidence";

const bb = projects.find((p) => p.slug === "brilliant-builders");
const ang = projects.find((p) => p.slug === "angstrom");

const SelectedWork = () => (
  <section className="px-5 py-20 sm:px-8 lg:px-12">
    <h2 className="font-slab text-3xl font-extrabold sm:text-4xl">Selected work</h2>

    <Link to={`/work/${bb.slug}`} className="group mt-10 block">
      <img src={bb.image.src} alt={bb.image.alt} width={bb.image.w} height={bb.image.h} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover object-right sm:aspect-[21/9]" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h3 className="font-slab text-3xl font-extrabold underline-offset-8 group-hover:underline sm:text-4xl">{bb.title}</h3>
          <p className="mt-3 max-w-prose text-[17px] leading-relaxed text-stone">{bb.summary}</p>
        </div>
        <dl className="grid grid-cols-2 content-start gap-6">
          {["classes", "slam"].map((k) => (
            <div key={k} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-3">
              <dt className="text-[15px] text-stone">{evidence[k].label}</dt>
              <dd className="font-slab text-3xl font-extrabold">{evidence[k].value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Link>

    <Link to={`/work/${ang.slug}`} className="group mt-16 grid items-center gap-6 border-t border-line pt-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-12">
      <div>
        <h3 className="font-slab text-2xl font-extrabold underline-offset-8 group-hover:underline sm:text-3xl">{ang.title}</h3>
        <p className="mt-3 max-w-prose leading-relaxed text-stone">{ang.summary}</p>
      </div>
      <img src={ang.image.src} alt={ang.image.alt} width={ang.image.w} height={ang.image.h} loading="lazy" className="h-auto w-full rounded-xl border border-line" />
    </Link>

    <Link to="/work" className="mt-10 inline-flex min-h-[44px] items-center font-semibold underline underline-offset-8">
      See all work
    </Link>
  </section>
);

export default SelectedWork;
