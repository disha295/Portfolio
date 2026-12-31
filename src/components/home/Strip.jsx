import { useRef, useState } from "react";

const CodeFigure = ({ file, path, code }) => (
  <figure className="home-code bg-paper">
    <figcaption className="text-label text-stone">{path}</figcaption>
    <pre tabIndex={0} aria-label={`Code from ${file}`} className="font-mono text-label"><code>{code}</code></pre>
  </figure>
);

// Screens side by side: drag with a mouse, swipe on touch, arrow keys when focused.
const Strip = ({ name, items }) => {
  const start = useRef(null);
  const [drag, setDrag] = useState(false);

  const down = (e) => {
    if (e.pointerType !== "mouse" || e.button || e.target.closest("pre")) return;
    start.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag(true);
  };
  const move = (e) => {
    if (start.current) e.currentTarget.scrollLeft = start.current.left - (e.clientX - start.current.x);
  };
  const up = () => {
    start.current = null;
    setDrag(false);
  };
  const keys = (e) => {
    if (e.target !== e.currentTarget || !/^Arrow(Left|Right)$/.test(e.key)) return;
    e.preventDefault();
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    e.currentTarget.scrollBy({ left: (e.key === "ArrowRight" ? 0.6 : -0.6) * e.currentTarget.clientWidth, behavior });
  };

  return (
    <div
      className={`home-strip gutter ${drag ? "is-dragging" : ""}`}
      tabIndex={0}
      role="region"
      aria-label={`${name} screens. Drag, swipe or use the arrow keys.`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={keys}
    >
      {items.map((item) =>
        item.code ? (
          <CodeFigure key={item.path} {...item} />
        ) : (
          <figure key={item.src}>
            <img src={item.src} width={item.w} height={item.h} alt={item.alt} draggable="false" />
          </figure>
        )
      )}
    </div>
  );
};

export default Strip;
