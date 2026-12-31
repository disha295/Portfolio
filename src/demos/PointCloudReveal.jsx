import { useEffect, useRef, useState } from "react";
import useInView from "../interaction/useInView";
import useReducedMotion from "../components/study/useReducedMotion";

// Sample the photo into points: dense where the brightness changes (edges), sparse on flat areas
const samplePoints = (img) => {
  const w = 480;
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data;
  const lum = (x, y) => {
    const i = (y * w + x) * 4;
    return 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
  };
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const points = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const edge = Math.abs(lum(x + 1, y) - lum(x - 1, y)) + Math.abs(lum(x, y + 1) - lum(x, y - 1));
      if (rand() > 0.035 + Math.min(1, edge / 90) * 0.6) continue;
      const i = (y * w + x) * 4;
      // Lift dark pixels a little so they read on a dark ground
      const lift = (v) => Math.round(40 + v * 0.84);
      points.push({ x: x / w, y: y / h, z: lum(x, y) / 255 - 0.45 + (y / h - 0.5) * 0.6, color: `rgb(${lift(px[i])} ${lift(px[i + 1])} ${lift(px[i + 2])})` });
    }
  }
  return points;
};

const PointCloudReveal = ({ src = "/media/still-room.webp", alt = "A person wearing the helmet looking around a room", className = "" }) => {
  const canvas = useRef(null);
  const points = useRef([]);
  const look = useRef([0, 0]);
  const touched = useRef(false);
  const [scan, setScan] = useState(0);
  const scanRef = useRef(0);
  const drawRef = useRef(() => {});
  const [ref, inView] = useInView({ once: true, threshold: 0.4 });
  const reduced = useReducedMotion();

  useEffect(() => {
    const c = canvas.current;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const { width, height } = c.getBoundingClientRect();
      if (!width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(width * dpr)) {
        c.width = Math.round(width * dpr);
        c.height = Math.round(height * dpr);
      }
      const g = c.getContext("2d");
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, width, height);
      const edge = (scanRef.current / 100) * width;
      if (!points.current.length || edge <= 0) return;
      const css = getComputedStyle(document.documentElement);
      g.save();
      g.beginPath();
      g.rect(0, 0, edge, height);
      g.clip();
      // The cloud always sits on a dark ground so photo colors stay readable in every theme
      g.fillStyle = "rgb(10 12 18)";
      g.fillRect(0, 0, width, height);
      const size = Math.max(1, width / 620);
      const [lx, ly] = look.current;
      for (const p of points.current) {
        g.fillStyle = p.color;
        g.fillRect(p.x * width + lx * p.z * width * 0.035, p.y * height + ly * p.z * height * 0.035, size, size);
      }
      g.restore();
      g.fillStyle = `rgb(${css.getPropertyValue("--accent")})`;
      g.fillRect(edge - 1.5, 0, 3, height);
    };
    drawRef.current = () => {
      frame ||= requestAnimationFrame(paint);
    };

    const img = new Image();
    img.onload = () => {
      points.current = samplePoints(img);
      drawRef.current();
    };
    img.src = src;

    const resize = new ResizeObserver(() => drawRef.current());
    resize.observe(c);
    const theme = new MutationObserver(() => drawRef.current());
    theme.observe(document.documentElement, { attributes: true });
    return () => {
      img.onload = null;
      resize.disconnect();
      theme.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [src]);

  useEffect(() => {
    scanRef.current = scan;
    drawRef.current();
  }, [scan]);

  // Sweep once when it first comes into view, unless the visitor got there first
  useEffect(() => {
    if (!inView || touched.current) return;
    let frame;
    let start;
    const step = (t) => {
      start ??= t;
      const k = reduced ? 1 : Math.min(1, (t - start) / 2600);
      setScan(62 * (1 - (1 - k) ** 3));
      if (k < 1 && !touched.current) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced]);

  const set = (v) => {
    touched.current = true;
    setScan(Math.min(100, Math.max(0, v)));
  };
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!reduced) look.current = [((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2];
    if (e.buttons) set(((e.clientX - r.left) / r.width) * 100);
    else drawRef.current();
  };

  return (
    <figure ref={ref} className={className}>
      <div
        data-snap="drag me"
        className="relative cursor-ew-resize select-none"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={move}
      >
        <img src={src} alt={alt} width="1920" height="1080" draggable="false" loading="lazy" className="block h-auto w-full" />
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      </div>
      <label className="flex items-center gap-4 text-[15px] font-semibold">
        Scan line
        <input
          type="range"
          min="0"
          max="100"
          value={Math.round(scan)}
          onChange={(e) => set(Number(e.target.value))}
          aria-valuetext={`${Math.round(scan)}% of the photo shown as points`}
          className="h-11 min-w-0 flex-1 cursor-pointer accent-accentText"
        />
        <span className="w-12 text-right font-mono text-sm">{Math.round(scan)}%</span>
      </label>
      <figcaption className="max-w-[65ch] text-[15px] text-stone">
        Drawn from the photo&apos;s edges in your browser, as an illustration. The real pipeline builds its map with ORB-SLAM on a Jetson Nano at 15 FPS.
      </figcaption>
    </figure>
  );
};

export default PointCloudReveal;
