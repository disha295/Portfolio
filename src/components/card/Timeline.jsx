import { useState } from "react";

// [start "year-month", end or null for present, role, line, school]
const spans = [
  ["2021-11", "2022-06", "Software Engineer Intern, Ness Digital Engineering, India", "Redesigned Node.js REST APIs to fix latency under high banking load.", "Ness"],
  ["2022-08", "2023-12", "Master’s degree in Computer Science, University of Illinois Springfield", "Aug 2022 to Dec 2023.", "Master’s", true],
  ["2024-02", "2025-01", "Machine Learning Engineer, University of Illinois Springfield", "Built an evaluation framework for an HR RAG system using precision, recall and F1.", "UIS"],
  ["2025-01", "2025-07", "Data Analyst, Innovise Technology, remote", "Rebuilt healthcare ETL pipelines in Python and SQL with automated validation.", "Innovise"],
  ["2025-07", null, "AI Developer, Angstrom, Chicago", "Built a document-intelligence RAG pipeline on self-hosted Llama 3 and FAISS.", "Angstrom"],
];

const month = (s) => {
  const [y, m] = s.split("-").map(Number);
  return y * 12 + m - 1;
};
const names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const nice = (s) => (s ? `${names[Number(s.slice(5)) - 1]} ${s.slice(0, 4)}` : "present");

const today = new Date();
const START = month("2021-11");
const END = today.getFullYear() * 12 + today.getMonth() + 1;
const at = (m) => `${((m - START) / (END - START)) * 100}%`;
const years = [];
for (let y = 2022; y * 12 < END; y++) years.push(y);

const Timeline = () => {
  const [pick, setPick] = useState(spans.length - 1);
  const [from, to, role, line] = spans[pick];
  return (
    <>
      <div className="hidden md:block">
        <div className="relative h-32">
          {years.map((y) => (
            <span key={y} className="absolute bottom-0 top-0 border-l border-line pl-1 font-mono text-xs text-stone" style={{ left: at(y * 12) }}>{y}</span>
          ))}
          {spans.map(([a, b, r, , short, school], i) => (
            <button
              key={r}
              type="button"
              aria-pressed={pick === i}
              aria-label={`${r}, ${nice(a)} to ${nice(b)}`}
              onPointerEnter={() => setPick(i)}
              onFocus={() => setPick(i)}
              onClick={() => setPick(i)}
              className={`absolute top-10 h-16 overflow-hidden whitespace-nowrap border-2 border-paper px-2 text-left text-sm font-semibold transition-[filter,transform] active:scale-[0.97] aria-pressed:bg-ink aria-pressed:text-paper ${school ? "bg-line text-ink" : "bg-night text-onNight"}`}
              style={{ left: at(month(a)), width: `calc(${at((b ? month(b) + (i === 2 ? 0 : 1) : END))} - ${at(month(a))})` }}
            >
              {short}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-6 min-h-[8rem]">
          <p className="font-mono text-sm">{nice(from)} to {nice(to)}</p>
          <p className="mt-1 font-slab text-2xl font-extrabold">{role}</p>
          <p className="mt-2 max-w-prose text-[17px] text-stone">{line}</p>
        </div>
      </div>
      <ol className="border-l-2 border-ink md:hidden">
        {[...spans].reverse().map(([a, b, r, l, , school]) => (
          <li key={r} className="relative pb-8 pl-5 last:pb-0">
            <span className={`absolute -left-[7px] top-1 h-3 w-3 ${school ? "bg-line" : "bg-ink"}`} />
            <p className="font-mono text-sm">{nice(a)} to {nice(b)}</p>
            <h3 className="mt-1 font-semibold">{r}</h3>
            {!school && <p className="mt-1 text-stone">{l}</p>}
          </li>
        ))}
      </ol>
    </>
  );
};

export default Timeline;
