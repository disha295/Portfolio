import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import corpus from "../data/corpus";
import { analyze, splitRequirements, RESUME_YEARS } from "../match/engine";
import results from "../match/eval-results.json";
import samples from "../match/samples";

const RESUME = "/doc/DishaShetiya-Resume.pdf";
const EMAIL = "dishetiya@gmail.com";
const MIN_CHARS = 40;
const byId = Object.fromEntries(corpus.map((c) => [c.id, c]));
// The verdict is always a word; weight and ink only help
const verdict = { match: ["Match", "font-semibold"], partial: ["Partial", "text-ink"], gap: ["Gap", "font-semibold text-accentText"] };
const h2 = "max-w-[22ch] text-big text-stone";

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
      <p className="mt-8 font-semibold">{count(rows)}</p>

      {checked.length > 0 && (
        <table role="table" className="mt-8 block w-full border-collapse text-left md:table md:table-fixed">
          <caption className="sr-only">Each job requirement with my status and evidence, in the order of the job description</caption>
          <colgroup>
            <col style={{ width: "34%" }} />
            <col style={{ width: "12%" }} />
            <col />
          </colgroup>
          <thead role="rowgroup" className="sr-only">
            <tr role="row">
              <th role="columnheader" scope="col">Requirement</th>
              <th role="columnheader" scope="col">Status</th>
              <th role="columnheader" scope="col">Evidence</th>
            </tr>
          </thead>
          <tbody role="rowgroup" className="block md:table-row-group">
            {checked.map((r) => (
              <tr role="row" key={r.text} className="block border-t border-line py-6 align-top md:table-row md:py-0">
                <th role="rowheader" scope="row" className="block break-words font-semibold md:table-cell md:py-7 md:pr-8 md:align-top">{r.text}</th>
                <td role="cell" className={`mt-2 block md:mt-0 md:table-cell md:py-7 md:pr-8 md:align-top ${verdict[r.status][1]}`}>
                  {verdict[r.status][0]}
                </td>
                <td role="cell" className="mt-2 block md:mt-0 md:table-cell md:py-7 md:align-top">
                  {r.ids.map((id) => (
                    <p key={id} className="mb-3 max-w-[62ch]">
                      {byId[id].text}{" "}
                      <Link to={byId[id].to} className="name inline-block py-1">{byId[id].project}</Link>
                    </p>
                  ))}
                  {notes(r).map((n) => (
                    <p key={n} className="max-w-[62ch] text-stone">{n}</p>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {ask.length > 0 && (
        <div className="mt-16">
          <h3 className="font-semibold">Ask me</h3>
          <p className="mt-1 max-w-[62ch] text-stone">I give these no status. Ask me directly.</p>
          <ul className="mt-6">
            {ask.map((r) => (
              <li key={r.text} className="border-t border-line py-5">
                <p className="max-w-[62ch] break-words">{r.text}</p>
                {askNote[r.ask] && (
                  <p className="mt-1 max-w-[62ch] text-stone">
                    {askNote[r.ask]} {r.ask === "design" && <Link to="/#work" className="name inline-block py-1">See my work</Link>}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-2">
        <button type="button" onClick={copy} className="tl">Copy summary</button>
        <a href={RESUME} target="_blank" rel="noreferrer" className="tl">Read my resume</a>
        <a href={`mailto:${EMAIL}`} className="tl">Email me</a>
        <span role="status" className="text-stone">{copied}</span>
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
      <section className="gutter pb-24 pt-16 lg:pt-24">
        <h1 className="max-w-[24ch] text-big text-stone">
          Check <span className="text-ink">me</span> against your job.
        </h1>
        <p className="mt-8 max-w-[62ch]">
          Paste a job description. Each requirement gets a match, partial or gap, with my evidence beside it. It all runs in your browser.
        </p>

        <form onSubmit={submit} noValidate className="mt-12">
          <label htmlFor="jd" className="block text-stone">Job description</label>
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
            className="mt-3 block w-full resize-y rounded-none border border-stone bg-transparent p-5 text-base text-ink placeholder:text-stone"
          />
          {error && (
            <p id="jd-error" role="alert" className="mt-3 font-semibold text-accentText">{error}</p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
            <button type="submit" className="btn-primary min-w-[9rem]">Check</button>
            <span className="w-full text-stone sm:w-auto">Or try an invented job:</span>
            {samples.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setText(s.text);
                  setError("");
                }}
                className="tl"
              >
                {s.label}
              </button>
            ))}
          </div>
        </form>
      </section>

      <section aria-labelledby={check ? "results-title" : undefined} aria-live="polite" className={check ? "gutter py-24" : undefined}>
        {check && (
          <>
            <h2 id="results-title" className={h2}>
              Here is how <span className="text-ink">I compare</span>.
            </h2>
            {!model && !import.meta.env.VITE_REVIEW && (
              <div className="mt-6 flex flex-wrap items-center gap-x-4">
                <button type="button" onClick={compareMeaning} className="tl">Compare meaning too</button>
                <span className="text-stone">Optional. Downloads a 50 MB language model from this site.</span>
              </div>
            )}
            <p className="mt-4 max-w-[62ch] text-stone" data-model={model?.state}>
              {model?.state === "loading" &&
                `Loading the language model${model.percent ? `: ${model.percent}%` : ""}. The results below are from word matching.`}
              {model?.state === "done" && "Refined with the language model, running in your browser."}
              {model?.state === "failed" && "The language model did not load, so this is the word-match result only."}
            </p>
            <Results key={check.id} rows={check.rows} />
          </>
        )}
      </section>

      <section className="gutter py-24 lg:py-32">
        <h2 className={h2}>
          Here is <span className="text-ink">how it works</span>.
        </h2>
        <div className="mt-8 max-w-[62ch] space-y-5">
          <p>The page splits the job post into requirement lines. It looks for named tools and skills in each line and checks them against short statements from my resume and the two websites I designed.</p>
          <p>If you ask for it, a small language model (bge-small) then compares meaning. It helps with lines that name no tool. A named technology I have no evidence for is not marked as a match.</p>
          <p>The text you paste stays in your browser. The model and its runtime are downloaded from this site, and nothing you paste is sent anywhere.</p>
          <p>It can be wrong. It reads words and rough meaning, not depth of experience. There is no overall fit score.</p>
        </div>

        <h2 className={`${h2} mt-32`}>
          Here is how well <span className="text-ink">it did in testing</span>.
        </h2>
        <p className="mt-8 max-w-[62ch]">
          Held-out test: {held.lines} requirement lines from {results.jds.heldOut} invented job descriptions that were not used to tune the thresholds. The totals were seen once before the final changes, so the test is not fully blind.
        </p>
        <dl className="mt-8 max-w-[62ch]">
          {[
            ["Lines given the expected status", "accuracy"],
            ["Marked match, and should be", "matchPrecision"],
            ["Should be match, and found", "matchRecall"],
          ].map(([label, key]) => (
            <div key={key} className="flex items-baseline justify-between gap-6 border-t border-line py-4">
              <dt>{label}</dt>
              <dd className="font-semibold">{pct(held[key])}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 max-w-[62ch] text-stone">
          Treat these as optimistic. An AI wrote the matcher, the test jobs and the expected answers, and no person has reviewed the labels yet. On the {dev.lexical.lines} tuning lines, the language model only raised accuracy from {pct(dev.lexical.accuracy)} to {pct(dev.embeddings.accuracy)}. That is a small gain for a 50 MB download, so it is optional.
        </p>
      </section>
    </>
  );
};

export default Match;
