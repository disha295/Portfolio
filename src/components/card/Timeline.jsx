// [start "year-month", end or null for present, company or school, role, line]
const spans = [
  ["2025-07", null, "Angstrom", "AI Developer, Chicago", "Built a document-intelligence RAG pipeline on self-hosted Llama 3 and FAISS."],
  ["2025-01", "2025-07", "Innovise Technology", "Data Analyst, remote", "Rebuilt healthcare ETL pipelines in Python and SQL with automated validation."],
  ["2024-02", "2025-01", "University of Illinois Springfield", "Machine Learning Engineer", "Built an evaluation framework for an HR RAG system using precision, recall and F1."],
  ["2022-08", "2023-12", "University of Illinois Springfield", "Master’s degree in Computer Science", ""],
  ["2021-11", "2022-06", "Ness Digital Engineering", "Software Engineer Intern, India", "Redesigned Node.js REST APIs to fix latency under high banking load."],
  ["2019-08", "2022-05", "MIT ADT University", "Bachelor’s degree in Computer Science and Engineering", ""],
];

const names = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const nice = (s) => (s ? `${names[Number(s.slice(5)) - 1]} ${s.slice(0, 4)}` : "present");

// A thin line down the left with a small dot for each place
const Timeline = () => (
  <ol className="max-w-[46rem]">
    {spans.map(([from, to, place, role, line]) => (
      <li key={from} className="relative pb-9 pl-8 last:pb-0">
        <span aria-hidden="true" className="absolute bottom-0 left-[3px] top-3 w-px bg-line [li:last-child>&]:hidden" />
        <span aria-hidden="true" className="absolute left-0 top-[0.6rem] h-[7px] w-[7px] rounded-full bg-accentText" />
        <h3 className="font-semibold">{place}</h3>
        <p>{role}</p>
        {line && <p className="text-stone">{line}</p>}
        <p className="text-label text-stone">{nice(from)} to {nice(to)}</p>
      </li>
    ))}
  </ol>
);

export default Timeline;
