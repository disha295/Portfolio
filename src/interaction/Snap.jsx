import { useEffect, useRef } from "react";

// Signature interaction: detection brackets lock onto whatever the pointer is over.
// Add data-snap="label" to name the target. data-snap="off" opts an element (and its children) out.
const TARGET = "a, button, [data-snap], label[for], summary";

const Snap = () => {
  const box = useRef(null);
  const tag = useRef(null);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const el = box.current;
    let target = null;
    let now = null;
    let frame = 0;

    const tick = () => {
      frame = 0;
      if (!target?.isConnected) return hide();
      const r = target.getBoundingClientRect();
      const goal = [r.left - 7, r.top - 7, r.width + 14, r.height + 14];
      const k = still.matches || !now ? 1 : 0.28;
      now ??= [goal[0] - 10, goal[1] - 10, goal[2] + 20, goal[3] + 20];
      now = now.map((v, i) => v + (goal[i] - v) * k);
      el.style.transform = `translate(${now[0]}px, ${now[1]}px)`;
      el.style.width = `${now[2]}px`;
      el.style.height = `${now[3]}px`;
      if (now.some((v, i) => Math.abs(v - goal[i]) > 0.3)) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(tick);
    };
    const hide = () => {
      target = null;
      now = null;
      el.dataset.on = "false";
    };
    const over = (e) => {
      const next = e.target.closest?.(TARGET);
      if (next === target) return;
      if (!next || next.closest('[data-snap="off"], .det') || next.offsetHeight > innerHeight * 0.85) return hide();
      target = next;
      tag.current.textContent = next.dataset.snap ?? "";
      el.dataset.on = "true";
      wake();
    };
    const scroll = () => target && wake();

    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", hide);
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", hide);
      removeEventListener("scroll", scroll);
    };
  }, []);

  return (
    <div ref={box} aria-hidden="true" className="snap" data-on="false">
      <span ref={tag} className="snap-label" />
    </div>
  );
};

export default Snap;
