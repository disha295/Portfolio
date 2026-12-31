import { Link } from "react-router-dom";
import StatusTag from "../StatusTag";

const rows = [
  ["Builds retrieval (RAG) pipelines", "match"],
  ["3+ years of AI engineering", "partial"],
  ["Runs Kubernetes in production", "gap"],
];

const MatchInvite = () => (
  <section className="bg-night px-5 py-20 text-onNight sm:px-8 lg:px-12">
    <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
      <div>
        <h2 className="font-slab text-3xl font-extrabold sm:text-4xl">Check me against your job post</h2>
        <p className="mt-5 max-w-md text-[17px] leading-relaxed">
          Paste a job description. Match goes through the requirements and shows what I meet, what I partly meet and what I don&rsquo;t.
        </p>
        <Link to="/match" className="btn-primary mt-8">Try Match</Link>
      </div>
      <figure className="rounded-xl bg-paper p-5 text-ink sm:p-7">
        <figcaption className="font-mono text-xs font-semibold text-stone">Example</figcaption>
        <ul className="mt-2">
          {rows.map(([text, status]) => (
            <li key={text} className="flex items-center justify-between gap-4 border-b border-line py-4 last:border-0 last:pb-0">
              <span>{text}</span>
              <StatusTag status={status} />
            </li>
          ))}
        </ul>
      </figure>
    </div>
  </section>
);

export default MatchInvite;
