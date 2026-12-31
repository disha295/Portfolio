import { useEffect, useRef } from "react";

// 1,300 dots, one for every thousand records. They step aside from the pointer and spring back.
const N = 1300;

const DotField = () => {
  const canvas = useRef(null);
  useEffect(() => {
    const c = canvas.current;
    const g = c.getContext("2d");
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    let dots = [], w = 0, h = 0, frame = 0, px = -999, py = -999;
    const draw = () => {
      frame = 0;
      let moving = false;
      g.clearRect(0, 0, w, h);
      g.fillStyle = `rgb(${getComputedStyle(document.documentElement).getPropertyValue("--ink")})`;
      const r = w < 600 ? 2 : 2.75;
      for (const d of dots) {
        const dx = d.x - px, dy = d.y - py, far = Math.hypot(dx, dy);
        if (far < 90 && far > 0.1) {
          d.vx += (dx / far) * (90 - far) * 0.04;
          d.vy += (dy / far) * (90 - far) * 0.04;
        }
        d.vx = (d.vx + (d.hx - d.x) * 0.06) * 0.8;
        d.vy = (d.vy + (d.hy - d.y) * 0.06) * 0.8;
        d.x += d.vx;
        d.y += d.vy;
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.05) moving = true;
        g.beginPath();
        g.arc(d.x, d.y, r, 0, 7);
        g.fill();
      }
      if (moving) wake();
    };
    const wake = () => (frame ||= requestAnimationFrame(draw));
    const size = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      const dpr = Math.min(2, devicePixelRatio || 1);
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.round(Math.sqrt((N * w) / h));
      const rows = Math.ceil(N / cols);
      dots = Array.from({ length: N }, (_, i) => {
        const hx = 3 + ((i % cols) * (w - 6)) / (cols - 1);
        const hy = 3 + (Math.floor(i / cols) * (h - 6)) / (rows - 1);
        return { hx, hy, x: hx, y: hy, vx: 0, vy: 0 };
      });
      wake();
    };
    const poke = (e) => {
      if (calm.matches) return;
      const b = c.getBoundingClientRect();
      px = e.clientX - b.left;
      py = e.clientY - b.top;
      wake();
    };
    const leave = () => {
      px = py = -999;
      wake();
    };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const theme = new MutationObserver(wake);
    theme.observe(document.documentElement, { attributes: true });
    c.addEventListener("pointermove", poke);
    c.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      theme.disconnect();
      c.removeEventListener("pointermove", poke);
      c.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} role="img" aria-label="1,300 dots, one for every thousand procurement records" className="block h-[42rem] w-full touch-pan-y sm:h-[min(72vh,44rem)]" />;
};

export default DotField;
