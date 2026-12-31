import { evidence } from "../data/evidence";

const MetricStrip = ({ keys }) => (
  <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
    {keys.map((k) => (
      <div key={k} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-4">
        <dt className="mt-1 text-[15px] text-stone">{evidence[k].label}</dt>
        <dd className="font-slab text-4xl font-extrabold">{evidence[k].value}</dd>
      </div>
    ))}
  </dl>
);

export default MetricStrip;
