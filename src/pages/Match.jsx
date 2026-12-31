import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import StatusTag from "../components/StatusTag";
import corpus from "../data/corpus";
import { analyze, splitRequirements, RESUME_YEARS } from "../match/engine";
import results from "../match/eval-results.json";
import samples from "../match/samples";

const RESUME = "/doc/DishaShetiya-Resume.pdf";
const EMAIL = "dishetiya@gmail.com";
const MIN_CHARS = 40;
const byId = Object.fromEntries(corpus.map((c) => [c.id, c]));
const link = "font-semibold text-accentText underline underline-offset-4";
const pad = "px-5 sm:px-8 lg:px-12";

const askNote = {
  design: "This check cannot judge design skill. My work can.",
  soft: "A resume cannot show this well.",
};

// Plain sentences that explain a status
const notes = (r) =>
  [
    r.missing.length && `Not in my evidence: ${r.missing.join(", ")}.`,
    r.listedOnly?.length && `Only in my skills list: ${r.listedOnly.join(", ")}.`,
    r.years > RESUME_YEARS && `My resume says ${RESUME_YEARS}+ years. This asks for ${r.years}.`,
    r.byMeaning && r.ids.length && "Judged on similar meaning, not on a named skill.",
    r.status === "gap" && !r.missing.length && !(r.years > RESUME_YEARS) &&
      (r.wordsOnly ? "Word matching found nothing for this. It may be phrased differently, so ask me." : "I found nothing in my evidence that shows this."),
  ].filter(Boolean);

const count = (rows) => {
  const n = (s) => rows.filter((r) => r.status === s).length;
  const gaps = n("gap");
  const ask = n("ask");
  return `${n("match")} matched, ${n("partial")} partial, ${gaps} ${gaps === 1 ? "gap" : "gaps"}${ask ? `, ${ask} to ask me about` : ""}`;
};

const plainText = (rows) => {
  const checked = rows
    .filter((r) => r.status !== "ask")
    .map((r) => [`[${r.status}] ${r.text}`, ...r.ids.map((id) => `  Evidence: ${byId[id].text}`), ...notes(r).map((n) => `  ${n}`)].join("\n"));
  const ask = rows.filter((r) => r.status === "ask").map((r) => `- ${r.text}`);
  return [
    `Disha Shetiya, checked against a job description: ${count(rows)}`,
    "Automatic check against my resume and work. It can be wrong.",
    "",
    ...checked,
    ...(ask.length ? ["", "Ask me directly:", ...ask] : []),
    "",
    `Contact: ${EMAIL}`,
  ].join("\n");
};

const Results = ({ rows }) => {
  const checked = rows.filter((r) => r.status !== "ask");
  const ask = rows.filter((r) => r.status === "ask");
  const [copied, setCopied] = useState("");
  const copy = () =>
    navigator.clipboard
      .writeText(plainText(rows))
      .then(() => setCopied("Copied."))
      .catch(() => setCopied("Copying was blocked by the browser."));

  return (
    <>
      <p className="mt-4 font-slab text-2xl font-extrabold sm:text-3xl">{count(rows)}</p>

      {checked.length > 0 && (
        <table role="table" className="mt-8 block w-full border-collapse text-left md:table md:table-fixed">
          <caption className="sr-only">Each job requirement with my status and evidence, in the order of the job description</caption>
          <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
            <tr role="row" className="border-b-2 border-ink text-sm">
              <th role="columnheader" scope="col" className="py-3 pr-6 font-semibold md:w-[36%]">Requirement</th>
              <th role="columnheader" scope="col" className="py-3 pr-6 font-semibold md:w-[7.5rem]">Status</th>
              <th role="columnheader" scope="col" className="py-3 font-semibold">Evidence</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="block border-t-2 border-ink md:table-row-group md:border-t-0">
            {checked.map((r) => (
              <tr role="row" key={r.text} className="block border-b border-line py-5 align-top md:table-row md:py-0">
                <th role="rowheader" scope="row" className="block break-words font-semibold md:table-cell md:py-5 md:pr-6 md:align-top">{r.text}</th>
                <td role="cell" className="mt-3 block md:mt-0 md:table-cell md:py-5 md:pr-6 md:align-top">
                  <StatusTag status={r.status} />
                </td>
                <td role="cell" className="mt-3 block text-[15px] leading-relaxed md:mt-0 md:table-cell md:py-5 md:align-top">
                  {r.ids.map((id) => (
                    <p key={id} className="mb-2 max-w-prose">
                      {byId[id].text}{" "}
                      <Link to={byId[id].to} className={`${link} inline-block py-1`}>{byId[id].project}</Link>
                    </p>
                  ))}
                  {notes(r).map((n) => (
                    <p key={n} className="text-stone">{n}</p>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {ask.length > 0 && (
        <div className="mt-12">
          <h3 className="font-slab text-2xl font-extrabold">Ask me</h3>
          <p className="mt-2 max-w-prose text-stone">I give these no status. Ask me directly.</p>
          <ul className="mt-4 border-t border-line">
            {ask.map((r) => (
              <li key={r.text} className="border-b border-line py-4">
                <p className="break-words font-semibold">{r.text}</p>
                {askNote[r.ask] && (
                  <p className="mt-1 text-[15px] text-stone">
                    {askNote[r.ask]} {r.ask === "design" && <Link to="/work" className={`${link} inline-block py-1`}>See my work</Link>}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={copy} className="btn-primary">Copy summary</button>
        <span role="status" className="text-[15px] text-stone">{copied}</span>
        <a href={RESUME} target="_blank" rel="noreferrer" className={`${link} flex min-h-[44px] items-center`}>Read my resume</a>
        <a href={`mailto:${EMAIL}`} className={`${link} flex min-h-[44px] items-center`}>Email me</a>
      </div>
    </>
  );
};

const pct = (v) => `${Math.round(v * 100)}%`;

const Match = () => {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [check, setCheck] = useState(null); // {id, lines, rows}
  const [model, setModel] = useState(null); // {state: loading|done|failed, percent}
  const worker = useRef(null);
  const current = useRef({ id: 0, lines: [] });

  useEffect(() => () => {
    worker.current?.terminate();
    worker.current = null;
  }, []);

  const failed = () => {
    setModel({ state: "failed" });
    worker.current?.terminate();
    worker.current = null;
  };

  // The model is only downloaded if the visitor asks for the second pass
  const startWorker = () => {
    const w = new Worker(new URL("../match/worker.js", import.meta.url), { type: "module" });
    w.onerror = failed;
    w.onmessage = ({ data }) => {
      if (data.type === "error") console.warn(data.message);
      const { id, lines } = current.current;
      if (data.type === "progress") setModel((m) => (m?.state === "loading" ? { state: "loading", percent: data.percent } : m));
      else if (data.id !== id) return;
      else if (data.type === "error") failed();
      else {
        setCheck({ id, lines, rows: analyze(lines, corpus, data.vecs) });
        setModel({ state: "done" });
      }
    };
    return w;
  };

  const submit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    const lines = trimmed.length >= MIN_CHARS ? splitRequirements(trimmed) : [];
    const id = current.current.id + 1;
    current.current = { id, lines };
    if (!lines.length) {
      setCheck(null);
      setModel(null);
      setError(
        !trimmed
          ? "Paste a job description first, or pick a sample."
          : trimmed.length < MIN_CHARS
            ? "That is too short to check. Paste the requirements or responsibilities from the job post."
            : "I could not find any requirements in that text. Paste the requirements or responsibilities, one per line."
      );
      return;
    }
    setError("");
    setCheck({ id, lines, rows: analyze(lines, corpus) });
    setModel(null);
  };

  const compareMeaning = () => {
    setModel({ state: "loading" });
    try {
      worker.current ??= startWorker();
      worker.current.postMessage({ ...current.current, corpus: corpus.map((c) => c.text) });
    } catch {
      failed();
    }
  };

  const held = results.heldOut[results.shipped];
  const dev = results.dev;

  return (
    <>
      <section className={`${pad} py-14 sm:py-20`}>
        <h1 className="max-w-3xl font-slab text-4xl font-extrabold sm:text-6xl">Check me against your job</h1>
        <p className="mt-5 max-w-prose text-[17px] leading-relaxed text-stone sm:text-lg">
          Paste a job description. Each requirement gets a match, partial or gap, with my evidence beside it. It all runs in your browser.
        </p>

        <form onSubmit={submit} noValidate className="mt-10 max-w-3xl">
          <label htmlFor="jd" className="block font-semibold">Job description</label>
          <textarea
            id="jd"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            rows={10}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "jd-error" : undefined}
            placeholder="Paste the requirements and responsibilities here"
            className="mt-2 block w-full resize-y rounded-lg border border-stone bg-paper p-4 text-[16px] leading-relaxed text-ink placeholder:text-stone"
          />
          {error && (
            <p id="jd-error" role="alert" className="mt-3 font-semibold">{error}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-primary min-w-[9rem]">Check</button>
            <span className="w-full text-[15px] text-stone sm:ml-3 sm:w-auto">Or try an invented job:</span>
            {samples.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setText(s.text);
                  setError("");
                }}
                className="min-h-[44px] rounded-full border border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-paper"
              >
                {s.label}
              </button>
            ))}
          </div>
        </form>
      </section>

      <section aria-labelledby={check ? "results-title" : undefined} aria-live="polite" className={check ? `${pad} pb-16` : undefined}>
        {check && (
          <>
            <h2 id="results-title" className="font-slab text-3xl font-extrabold sm:text-4xl">Results</h2>
            {!model && !import.meta.env.VITE_REVIEW && (
              <div className="mt-3 flex flex-wrap items-center gap-x-4">
                <button type="button" onClick={compareMeaning} className={`${link} min-h-[44px]`}>Compare meaning too</button>
                <span className="text-[15px] text-stone">Optional. Downloads a 50 MB language model from this site.</span>
              </div>
            )}
            <p className="mt-3 max-w-prose font-mono text-sm text-stone" data-model={model?.state}>
              {model?.state === "loading" &&
                `Loading the language model${model.percent ? `: ${model.percent}%` : ""}. The results below are from word matching.`}
              {model?.state === "done" && "Refined with the language model, running in your browser."}
              {model?.state === "failed" && "The language model did not load, so this is the word-match result only."}
            </p>
            <Results key={check.id} rows={check.rows} />
          </>
        )}
      </section>

      <section className={`${pad} border-t border-line py-16`}>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
          <div className="max-w-prose space-y-4 text-[17px] leading-relaxed">
            <h2 className="font-slab text-3xl font-extrabold">How this works</h2>
            <p>The page splits the job post into requirement lines. It looks for named tools and skills in each line and checks them against short statements from my resume and the two websites I designed.</p>
            <p>If you ask for it, a small language model (bge-small) then compares meaning. It helps with lines that name no tool. A named technology I have no evidence for is not marked as a match.</p>
            <p>The text you paste stays in your browser. The model and its runtime are downloaded from this site, and nothing you paste is sent anywhere.</p>
            <p>It can be wrong. It reads words and rough meaning, not depth of experience. There is no overall fit score.</p>
          </div>
          <div className="max-w-md">
            <h2 className="font-slab text-3xl font-extrabold">How well it did in testing</h2>
            <p className="mt-4 text-[17px] leading-relaxed">
              Held-out test: {held.lines} requirement lines from {results.jds.heldOut} invented job descriptions that were not used to tune the thresholds. The totals were seen once before the final changes, so the test is not fully blind.
            </p>
            <dl className="mt-6">
              {[
                ["Lines given the expected status", "accuracy"],
                ["Marked match, and should be", "matchPrecision"],
                ["Should be match, and found", "matchRecall"],
              ].map(([label, key]) => (
                <div key={key} className="flex items-baseline justify-between gap-6 border-t border-line py-3">
                  <dt className="text-[15px]">{label}</dt>
                  <dd className="font-mono text-lg font-semibold">{pct(held[key])}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[15px] leading-relaxed text-stone">
              Treat these as optimistic. An AI wrote the matcher, the test jobs and the expected answers, and no person has reviewed the labels yet. On the {dev.lexical.lines} tuning lines, the language model only raised accuracy from {pct(dev.lexical.accuracy)} to {pct(dev.embeddings.accuracy)}. That is a small gain for a 50 MB download, so it is optional.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export default Match;
