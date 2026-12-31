import { useState } from "react";
import { docker, tum } from "../../data/snippets";
import CodePane from "./CodePane";

const BROKEN = "sed 's/make -j/make -j2/'";
const FIXED = "sed -E 's/make -j[0-9]*/make -j1/'";
const LINE = "make -j4";
const CAP = 4.3; // GB, what Docker was capped at
const EACH = 0.5; // GB per compile, assumed

// Runs a single s/// expression on a line, the way sed would for these patterns.
const sed = (command, line) => {
  const m = command.match(/^\s*(?:sed\s+)?(?:-i\s+)?(-E\s+)?(?:-i\s+)?(['"]?)s\/((?:\\.|[^/])*)\/((?:\\.|[^/])*)\/(g?)\2\s*$/);
  if (!m) return null;
  const [, extended, , pattern, to, g] = m;
  // Without -E, + ? ( ) { } | are ordinary characters.
  const source = extended ? pattern : pattern.replace(/\\([+?(){}|])|([+?(){}|])/g, (_, special, plain) => special ?? `\\${plain}`);
  try {
    return line.replace(new RegExp(source, g), to.replace(/\$/g, "$$$$"));
  } catch {
    return null;
  }
};

const SedBug = () => {
  const [command, setCommand] = useState(BROKEN);
  const [tab, setTab] = useState(0);
  const out = sed(command, LINE);
  const flag = out?.match(/^\s*make(?:\s+-j\s*(\d*))?/);
  const jobs = !flag ? null : flag[1] === undefined ? 1 : flag[1] === "" ? Infinity : Math.max(1, Number(flag[1]));
  const need = jobs === null ? 0 : jobs * EACH;
  const killed = need > CAP;
  const cells = Math.min(jobs ?? 0, 32);
  const scale = Math.max(12, cells * EACH);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
      <div className="min-w-0">
        <div className="flex flex-wrap gap-x-6" role="group" aria-label="Choose a sed command">
          {[["The sed that broke it", BROKEN], ["The fix", FIXED]].map(([name, value]) => (
            <button key={name} type="button" aria-pressed={command === value} onClick={() => setCommand(value)} className="min-h-[44px] text-[15px] font-semibold text-stone underline-offset-8 active:scale-[0.97] aria-pressed:text-ink aria-pressed:underline">
              {name}
            </button>
          ))}
        </div>
        <label className="mt-3 block text-[15px]">
          Edit the command
          <input value={command} onChange={(e) => setCommand(e.target.value)} spellCheck="false" autoComplete="off" autoCapitalize="off" className="mt-1 block min-h-[48px] w-full border-b-2 border-ink bg-transparent font-mono text-[15px] sm:text-xl" />
        </label>
        <p className="mt-6 text-[15px] text-stone">
          Run on <code className="font-mono">{LINE}</code>, it gives
        </p>
        <p className={`break-words font-mono text-[clamp(2rem,7vw,5rem)] font-bold leading-tight ${killed ? "text-accentText" : ""}`} data-testid="sed-out">
          {out ?? "not a sed s/// command"}
        </p>
        {jobs !== null && (
          <>
            <div className="relative mt-6 h-20 border-y-2 border-ink" role="img" aria-label={`${jobs === Infinity ? "Unlimited" : jobs} parallel compiles against a ${CAP} GB cap`}>
              <div className="flex h-full overflow-hidden py-2">
                {Array.from({ length: cells }, (_, i) => (
                  <span key={i} className={`h-full shrink-0 border-r-2 border-paper transition-colors duration-200 ${(i + 1) * EACH > CAP ? "bg-accentText" : "bg-ink"}`} style={{ width: `${(EACH / scale) * 100}%` }} />
                ))}
              </div>
              <span className="absolute -bottom-2 -top-2 border-l-4 border-dashed border-ink" style={{ left: `${(CAP / scale) * 100}%` }} />
            </div>
            <p className="mt-3 text-right font-mono text-[13px]" style={{ width: `${(CAP / scale) * 100}%`, minWidth: "8rem" }}>
              {CAP} GB cap
            </p>
          </>
        )}
        <p className="mt-4 font-slab text-2xl font-extrabold sm:text-3xl" aria-live="polite" data-testid="verdict">
          {jobs === null
            ? "Write an s/old/new/ that leaves a make command."
            : killed
              ? `${jobs === Infinity ? "Unlimited" : jobs} compiles at once: cc1plus Killed.`
              : `${jobs === 1 ? "One compile at a time" : `${jobs} compiles at once`}: fits.`}
        </p>
        <p className="mt-2 max-w-prose text-[15px] text-stone">
          The cap and the killed build are real. The memory bar is a sketch that assumes {EACH} GB per compile; I did not measure that.
        </p>
      </div>
      <CodePane
        files={[docker, tum]}
        tab={tab}
        onTab={setTab}
        active={tab === 0 ? ["make -j1/"] : ['t_sec = float(parts[0])/1e9']}
        className="self-start"
      />
    </div>
  );
};

export default SedBug;
