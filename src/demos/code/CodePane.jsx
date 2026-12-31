import { useEffect, useRef, useState } from "react";

// A small tokenizer: enough for the Python, bash and Dockerfile excerpts on this page.
const WORDS = {
  python: "and as assert break class continue def del elif else except False finally for from if import in is lambda None not or pass raise return True try while with yield",
  bash: "for do done if then fi in while case esac",
  docker: "FROM RUN ENV COPY ADD WORKDIR CMD ENTRYPOINT ARG EXPOSE for do done",
};
const TOKEN = /("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|((?<![^\s])#.*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
const STYLE = { str: "text-design", com: "italic opacity-70", num: "text-accent", key: "font-bold text-accent", fn: "font-bold" };

const tokenize = (code, lang) => {
  const keys = new Set(WORDS[lang].split(" "));
  const lines = [[]];
  const push = (text, kind) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines[lines.length - 1].push([part, kind]);
    });
  let at = 0;
  for (const m of code.matchAll(TOKEN)) {
    push(code.slice(at, m.index));
    const [all, str, com, num, word] = m;
    const kind = str ? "str" : com ? "com" : num ? "num" : keys.has(word) ? "key" : code[m.index + all.length] === "(" ? "fn" : undefined;
    push(all, kind);
    at = m.index + all.length;
  }
  push(code.slice(at));
  return lines;
};

// files: snippet objects. active: array of substrings; the first line holding each is lit.
const CodePane = ({ files, tab = 0, onTab, active = [], note = "Private repo, excerpt", className = "" }) => {
  const file = files[tab];
  const pane = useRef(null);
  const [copied, setCopied] = useState("");
  const raw = file.code.split("\n");
  const lit = active.map((needle) => raw.findIndex((l) => l.includes(needle))).filter((i) => i >= 0);
  const first = lit[0] ?? -1;

  // Scroll inside the pane only, never the page.
  useEffect(() => {
    const box = pane.current;
    const row = box.querySelector(`[data-line="${first}"]`);
    if (!row) return;
    const top = row.offsetTop;
    if (top < box.scrollTop + 8 || top + row.offsetHeight > box.scrollTop + box.clientHeight - 8)
      box.scrollTo({ top: top - box.clientHeight / 3 });
  }, [first, tab]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopied("Copied");
    } catch {
      setCopied("Copy failed");
    }
    setTimeout(() => setCopied(""), 1600);
  };

  return (
    <div className={`flex min-w-0 flex-col bg-night text-onNight ${className}`}>
      {files.length > 1 && (
        <div className="flex flex-wrap gap-x-1 border-b border-onNight/25 px-2" role="group" aria-label="Files">
          {files.map((f, i) => (
            <button key={f.file} type="button" aria-pressed={i === tab} onClick={() => onTab(i)} className="min-h-[44px] border-b-2 border-transparent px-2 font-mono text-[13px] active:scale-[0.97] aria-pressed:border-accent aria-pressed:font-bold">
              {f.file}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between gap-3 px-4 py-1">
        <p className="min-w-0 text-[13px]">
          <span className="block font-semibold">{note}</span>
          <span className="block break-words font-mono">{file.path}</span>
        </p>
        <button type="button" onClick={copy} className="min-h-[44px] shrink-0 px-2 text-[13px] font-semibold underline underline-offset-4 active:scale-[0.97]">
          <span aria-live="polite">{copied || "Copy"}</span>
        </button>
      </div>
      <div ref={pane} tabIndex={0} role="region" aria-label={`Code from ${file.file}`} className="relative max-h-[22rem] min-h-0 flex-1 overflow-auto overscroll-x-contain border-t border-onNight/25 py-2 lg:max-h-[32rem]">
        <pre className="w-max min-w-full font-mono text-[13px] leading-6">
          {tokenize(file.code, file.lang).map((line, i) => {
            const on = lit.includes(i);
            return (
              <div key={i} data-line={i} aria-current={on || undefined} className={`flex pr-4 ${on ? "bg-onNight text-night [&_span]:!text-night [&_span]:!opacity-100" : ""}`}>
                <span aria-hidden="true" className="w-11 shrink-0 select-none pr-3 text-right opacity-70">{raw[i] === "..." ? "" : i + 1}</span>
                <code className="whitespace-pre">
                  {line.map(([text, kind], n) => (
                    <span key={n} className={STYLE[kind]}>{text}</span>
                  ))}
                </code>
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
};

export default CodePane;
