import { useEffect, useRef, useState } from "react";
import StatusTag from "../StatusTag";
import useReducedMotion from "./useReducedMotion";

const RfpPanel = () => (
  <div className="w-full">
    <p className="font-mono text-sm text-accent">RFP #2025-42-B</p>
    <ul className="mt-4">
      {["Scope of work", "Mandatory requirements", "Deliverables", "Evaluation criteria", "Risks and constraints", "Clarifications required", "Strategic insights"].map((s) => (
        <li key={s} className="border-t border-onNight/20 py-2.5 text-[15px]">{s}</li>
      ))}
    </ul>
  </div>
);

const boxes = [
  { x: 40, y: 92, w: 58, h: 118, label: "door" },
  { x: 150, y: 70, w: 100, h: 66, label: "window" },
  { x: 282, y: 150, w: 82, h: 70, label: "cabinet" },
  { x: 116, y: 164, w: 22, h: 26, label: "switch" },
];

const corners = ({ x, y, w, h }, l = 9) =>
  `M${x} ${y + l}V${y}H${x + l} M${x + w - l} ${y}H${x + w}V${y + l} M${x + w} ${y + h - l}V${y + h}H${x + w - l} M${x + l} ${y + h}H${x}V${y + h - l}`;

const ScanPanel = () => {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 400 280" role="img" aria-label="Drawing of a room outline with a scan line and boxes around a door, window, cabinet and switch" className="w-full">
      <path d="M20 40H380V240H20Z M20 40L75 75H325L380 40 M75 75V205H325V75 M20 240L75 205 M380 240L325 205" fill="none" className="stroke-onNight/60" strokeWidth="1.5" strokeDasharray="2 5" />
      {boxes.map((b) => (
        <g key={b.label}>
          <path d={corners(b)} fill="none" className="stroke-accent" strokeWidth="2.5" />
          <text x={b.x} y={b.y - 6} className="fill-onNight font-mono text-[12px]">{b.label}</text>
        </g>
      ))}
      <line x1="200" x2="200" y1="30" y2="250" className="stroke-accent2" strokeWidth="2">
        {!reduced && <animate attributeName="x1" values="20;380;20" dur="6s" repeatCount="indefinite" />}
        {!reduced && <animate attributeName="x2" values="20;380;20" dur="6s" repeatCount="indefinite" />}
      </line>
    </svg>
  );
};

const rows = [["Doors", 12, 12], ["Windows", 8, 7], ["Cabinets", 6, 6], ["Switches", 14, 16], ["Outlets", 22, 22]];

const ComparePanel = () => (
  <div className="w-full rounded-lg bg-paper p-4 text-ink">
    <table className="w-full text-left text-[15px]">
      <caption className="pb-2 text-left font-semibold">Cross-verification, room 214</caption>
      <thead className="text-stone">
        <tr className="border-b border-ink">
          {["Item", "RFP", "Scan", "Status"].map((h) => <th key={h} scope="col" className="py-2 font-medium">{h}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.map(([item, rfp, scan]) => (
          <tr key={item} className="border-b border-line">
            <th scope="row" className="py-2.5 font-normal">{item}</th>
            <td className="font-mono">{rfp}</td>
            <td className="font-mono">{scan}</td>
            <td>
              <StatusTag status={rfp === scan ? "match" : "gap"}>
                {rfp === scan ? "match" : scan > rfp ? `+${scan - rfp}` : `−${rfp - scan}`}
              </StatusTag>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const DecidePanel = () => (
  <div className="w-full rounded-2xl border-[10px] border-onNight/20 bg-paper p-4 text-ink">
    <p className="font-semibold">Level 2, room 214</p>
    <ul className="mt-3 text-[15px]">
      <li className="border-t border-line py-3">
        <span className="font-semibold">RFI-014 sent: window count</span>
        <span className="block text-stone">Mandatory requirements §3.2</span>
      </li>
      <li className="border-t border-line py-3">
        <span className="font-semibold">Approved: 2 extra switches</span>
        <span className="block text-stone">Clarifications required, Q7</span>
      </li>
    </ul>
    <div aria-hidden="true" className="flex gap-2 text-sm font-semibold">
      <span className="rounded-full bg-ink px-4 py-2 text-paper">Raise RFI</span>
      <span className="rounded-full border border-ink px-4 py-2">Next room</span>
    </div>
  </div>
);

const steps = [
  { title: "Read the RFP", text: "The analyzer reads every section of the RFP and organizes it into scope, requirements, deliverables, risks and clarifications.", Panel: RfpPanel },
  { title: "Scan the room", text: "The helmet scans as you walk and builds a 3D model from the point cloud. Object detection marks doors, windows, cabinets and switches, each with a confidence score.", Panel: ScanPanel },
  { title: "Compare", text: "What the scan found is checked against what the RFP calls for. Matches are confirmed, gaps are flagged, and each flag carries the clause behind it.", Panel: ComparePanel },
  { title: "Decide", text: "The report lands on the tablet. Raise an RFI or approve the change on the spot, and the decision is logged.", Panel: DecidePanel },
];

const Frame = ({ children }) => (
  <div className="flex min-h-[20rem] flex-col justify-center rounded-xl bg-night p-5 text-onNight sm:p-8">
    {children}
    <p className="mt-4 text-sm">Sample data</p>
  </div>
);

const HowItWorks = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  const ActivePanel = steps[active].Panel;

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number(e.target.dataset.i))),
      { rootMargin: "-50% 0px -50% 0px" }
    );
    refs.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="mt-10 lg:grid lg:grid-cols-[2fr_3fr] lg:gap-16">
      <ol>
        {steps.map((s, i) => (
          <li key={s.title} data-i={i} ref={(el) => (refs.current[i] = el)} className="py-8 lg:flex lg:min-h-[70vh] lg:flex-col lg:justify-center">
            <div className={`border-l-4 border-ink pl-5 ${active === i ? "" : "lg:border-line"}`}>
              <h3 className="font-slab text-2xl font-extrabold">
                <span className="font-mono text-lg">{i + 1}. </span>{s.title}
              </h3>
              <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-stone">{s.text}</p>
            </div>
            <div className="mt-6 lg:hidden">
              <Frame><s.Panel /></Frame>
            </div>
          </li>
        ))}
      </ol>
      <div className="hidden lg:block">
        <div className="sticky top-[12vh] flex h-[76vh] flex-col justify-center">
          <Frame><ActivePanel /></Frame>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
