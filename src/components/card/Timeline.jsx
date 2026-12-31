// [start "year-month", end or null for present, role, line]
const spans = [
  ["2019-08", "2022-05", "Bachelor’s degree in Computer Science and Engineering, MIT ADT University", ""],
  ["2021-11", "2022-06", "Software Engineer Intern, Ness Digital Engineering, India", "Redesigned Node.js REST APIs to fix latency under high banking load."],
  ["2022-08", "2023-12", "Master’s degree in Computer Science, University of Illinois Springfield", ""],
  ["2024-02", "2025-01", "Machine Learning Engineer, University of Illinois Springfield", "Built an evaluation framework for an HR RAG system using precision, recall and F1."],
  ["2025-01", "2025-07", "Data Analyst, Innovise Technology, remote", "Rebuilt healthcare ETL pipelines in Python and SQL with automated validation."],
  ["2025-07", null, "AI Developer, Angstrom, Chicago", "Built a document-intelligence RAG pipeline on self-hosted Llama 3 and FAISS."],
];

const names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const nice = (s) => (s ? `${names[Number(s.slice(5)) - 1]} ${s.slice(0, 4)}` : "present");

const Timeline = () => (
  <ol>
    {[...spans].reverse().map(([from, to, role, line]) => (
      <li key={role} className="grid gap-1 border-t border-line py-4 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12">
        <p className="text-stone">{nice(from)} to {nice(to)}</p>
        <div className="max-w-[62ch]">
          <h3 className="font-semibold">{role}</h3>
          {line && <p>{line}</p>}
        </div>
      </li>
    ))}
  </ol>
);

export default Timeline;
