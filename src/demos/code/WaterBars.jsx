// Bars, the two pointers and the water between them, for one step of the trace.
const WaterBars = ({ height, step, className = "h-64 sm:h-80" }) => {
  const tall = Math.max(1, ...height);
  const n = height.length;
  const { left, right } = step;
  const level = left < right ? Math.min(height[left], height[right]) : 0;
  return (
    <div role="img" aria-label={`Heights ${height.join(", ")}. Pointers at ${left} and ${right}.`}>
      <div className={`relative ${className}`}>
        <div className="absolute bottom-0 border-t-2 border-design bg-design/30 transition-all duration-200 motion-reduce:transition-none" style={{ left: `${((left + 0.5) / n) * 100}%`, width: `${(Math.max(0, right - left) / n) * 100}%`, height: `${(level / tall) * 100}%` }} />
        <div className="relative flex h-full items-end">
          {height.map((h, i) => (
            <span key={i} className="flex h-full flex-1 items-end justify-center">
              <span className={`w-[28%] min-w-[3px] max-w-[1.5rem] transition-colors ${i === left || i === right ? "bg-accentText" : "bg-ink/50"}`} style={{ height: `${Math.max(0.8, (h / tall) * 100)}%` }} />
            </span>
          ))}
        </div>
      </div>
      <div className="flex border-t-2 border-ink pt-1 text-center font-mono text-label" aria-hidden="true">
        {height.map((h, i) => (
          <span key={i} className="min-w-0 flex-1">
            {h}
            <span className="block font-semibold text-accentText">{i === left && i === right ? "LR" : i === left ? "L" : i === right ? "R" : "\u00a0"}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default WaterBars;
