import { useState } from "react";
import StatusTag from "../StatusTag";

const contract = [["Doors", 12], ["Windows", 8], ["Cabinets", 6], ["Switches", 14], ["Outlets", 22]];
const signed = (n) => (n > 0 ? `+${n}` : `−${-n}`);
const stepBtn = "h-11 w-11 shrink-0 rounded-full border border-ink font-mono text-lg hover:bg-ink hover:text-paper disabled:opacity-30";

const TryIt = () => {
  const [scan, setScan] = useState([12, 7, 6, 16, 22]);
  const change = (i, d) => setScan((s) => s.map((v, j) => (j === i ? Math.max(0, v + d) : v)));
  const gaps = contract.flatMap(([name, n], i) => (scan[i] === n ? [] : [`${name.toLowerCase()} ${signed(scan[i] - n)}`]));

  return (
    <div className="mt-8 max-w-3xl">
      <p className="font-mono text-sm text-stone">Sample data</p>
      <table className="mt-2 w-full text-left text-[15px]">
        <caption className="sr-only">Contract counts against scanned counts, sample data</caption>
        <thead className="text-stone">
          <tr className="border-b-2 border-ink">
            <th scope="col" className="py-2 font-medium">Item</th>
            <th scope="col" className="px-1 text-center font-medium">RFP</th>
            <th scope="col" className="px-1 text-center font-medium">Scanned</th>
            <th scope="col" className="text-right font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {contract.map(([name, n], i) => (
            <tr key={name} className="border-b border-line">
              <th scope="row" className="py-2 font-semibold">{name}</th>
              <td className="px-1 text-center font-mono">{n}</td>
              <td className="px-1">
                <div className="flex items-center justify-center gap-1 sm:gap-3">
                  <button type="button" className={stepBtn} onClick={() => change(i, -1)} disabled={scan[i] === 0} aria-label={`One fewer scanned: ${name}`}>−</button>
                  <span className="w-6 text-center font-mono">{scan[i]}</span>
                  <button type="button" className={stepBtn} onClick={() => change(i, 1)} aria-label={`One more scanned: ${name}`}>+</button>
                </div>
              </td>
              <td className="text-right">
                <StatusTag status={scan[i] === n ? "match" : "gap"}>{scan[i] === n ? "match" : `gap ${signed(scan[i] - n)}`}</StatusTag>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p aria-live="polite" className="mt-5 text-lg font-semibold">
        {gaps.length === 0
          ? "Every count matches the RFP. No RFI needed."
          : `${gaps.length} ${gaps.length === 1 ? "item needs" : "items need"} an RFI: ${gaps.join(", ")}.`}
      </p>
    </div>
  );
};

export default TryIt;
