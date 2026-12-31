import { useState } from "react";

const SAMPLE = `Leave policy (sample)

Full-time staff earn vacation days each month. Days can be used after the first pay period. Requests go to your supervisor at least two weeks ahead.

Sick leave is separate from vacation. Tell your supervisor before your shift starts. A doctor's note is needed for absences longer than three days.

Unused vacation carries over to the next year, up to a limit of ten days. Anything above that limit is lost on December 31 unless HR approves an exception in writing.

Holidays follow the university calendar. Staff who work on a holiday get another day off within ninety days.`;

const KEY = "Unused vacation carries over to the next year, up to a limit of ten days.";
const FROM = SAMPLE.indexOf(KEY);
const TO = FROM + KEY.length;

// Cuts at the last space before the size limit, then steps back by the overlap.
const split = (size, overlap) => {
  const out = [];
  let start = 0;
  while (start < SAMPLE.length) {
    let end = Math.min(start + size, SAMPLE.length);
    if (end < SAMPLE.length) {
      const space = SAMPLE.lastIndexOf(" ", end);
      if (space > start) end = space;
    }
    out.push([start, end]);
    if (end >= SAMPLE.length) break;
    const back = SAMPLE.indexOf(" ", end - overlap - 1) + 1;
    start = back > start && back <= end ? back : end + 1;
  }
  return out;
};

const Slider = ({ label, value, ...props }) => (
  <label className="block">
    <span className="flex justify-between text-[15px]">
      <span>{label}</span>
      <span className="font-mono text-accentText">{value}</span>
    </span>
    <input type="range" value={value} className="h-11 w-full accent-accentText" {...props} />
  </label>
);

const ChunkDemo = () => {
  const [size, setSize] = useState(190);
  const [overlap, setOverlap] = useState(20);
  const chunks = split(size, Math.min(overlap, size / 2));
  const whole = chunks.findIndex(([a, b]) => a <= FROM && b >= TO);
  const cuts = [...new Set([0, SAMPLE.length, FROM, TO, ...chunks.flat()])].sort((a, b) => a - b);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <p className="font-slab text-[clamp(5rem,12vw,10rem)] font-extrabold leading-none" aria-hidden="true">
          {chunks.length}
        </p>
        <p className="mb-6 font-slab text-xl font-extrabold">{chunks.length === 1 ? "chunk" : "chunks"} from one page of policy</p>
        <Slider label="Chunk size, characters" min="80" max="500" step="10" value={size} onChange={(e) => setSize(+e.target.value)} />
        <Slider label="Overlap, characters" min="0" max="150" step="10" value={overlap} onChange={(e) => setOverlap(+e.target.value)} />
        <p role="status" className={`mt-6 border-l-4 pl-4 text-lg ${whole > -1 ? "border-accentText" : "border-ink"}`}>
          {whole > -1
            ? `The answer survives: chunk ${whole + 1} holds the whole sentence.`
            : "Cut in half. No single chunk holds the sentence, so the model may see half an answer."}
        </p>
        <p className="mt-6 text-[15px] leading-relaxed text-stone">
          My chatbot used LangChain&rsquo;s recursive splitter: 1,000 characters with 200 overlap for web pages, 10,000 with 1,000 for PDFs.
        </p>
      </div>
      <div>
        <p className="mb-3 text-[15px] text-stone">
          Sample text I wrote for this demo, split by a simplified splitter that cuts between words. The bold sentence holds the answer. Add overlap to save it.
        </p>
        <p className="whitespace-pre-wrap text-lg leading-[2.1] sm:text-xl sm:leading-[2.1]">
          {cuts.slice(0, -1).map((a, i) => {
            const b = cuts[i + 1];
            const inside = chunks.map((c, n) => (c[0] <= a && c[1] >= b ? n : -1)).filter((n) => n > -1);
            const tint = inside.length > 1 ? "bg-accentText/30" : inside[0] % 2 ? "bg-stone/15" : inside.length ? "bg-accentText/10" : "";
            const starts = chunks.findIndex((c) => c[0] === a);
            return (
              <span key={a}>
                {starts > 0 && <sup className="mx-0.5 rounded-sm bg-ink px-1 font-mono text-xs text-paper">{starts + 1}</sup>}
                <span className={`box-decoration-clone py-1 transition-colors duration-200 ${tint} ${a >= FROM && b <= TO ? "font-bold underline decoration-accentText decoration-2 underline-offset-4" : ""}`}>
                  {SAMPLE.slice(a, b)}
                </span>
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
};

export default ChunkDemo;
