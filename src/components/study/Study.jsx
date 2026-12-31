import { useRef } from "react";

// The small pieces the project pages and their demos are built from.

export const soft = "rounded-xl shadow-[0_18px_48px_-24px_rgb(16_28_74/0.28)]";

export const Out = ({ href, children, className = "tl" }) => (
  <a href={href} target="_blank" rel="noreferrer" className={className}>
    {children}
  </a>
);

// A titled block inside one of the four parts
export const Block = ({ id, title, children, className = "" }) => (
  <div className={`gutter ${className}`}>
    <h3 id={id} className="text-sub">{title}</h3>
    {children && <div className="mt-2 max-w-[62ch] space-y-3 text-stone">{children}</div>}
  </div>
);

export const Shot = ({ img, alt, w, h, note, onOpen, tall = "lg:h-[min(56vh,28rem)]" }) => {
  const pic = <img src={`/media/${img}.webp`} alt={onOpen ? `${alt}. Open larger.` : alt} width={w} height={h} loading="lazy" draggable="false" className={`block h-auto w-full ${soft} ${tall} lg:w-auto lg:max-w-none`} />;
  return (
    <li className="w-[82vw] shrink-0 lg:w-auto">
      {onOpen ? (
        <button type="button" onClick={onOpen} className="block w-full cursor-zoom-in rounded-xl">{pic}</button>
      ) : (
        pic
      )}
      {note && <p className="mt-3 max-w-[46ch] text-label text-stone lg:w-0 lg:min-w-full">{note}</p>}
    </li>
  );
};

// Sideways strip: swipe, drag with a mouse, or focus it and use the arrow keys
export const Strip = ({ label, children }) => {
  const drag = useRef(null);
  const moved = useRef(false);
  const end = () => (drag.current = null);
  return (
    <ul
      tabIndex={0}
      aria-label={label}
      className="gutter flex cursor-grab select-none scroll-px-5 items-start gap-5 overflow-x-auto overscroll-x-contain pb-8 pt-2 [scrollbar-width:thin] focus-visible:-outline-offset-4 active:cursor-grabbing sm:scroll-px-8 lg:scroll-px-12"
      onPointerDown={(e) => {
        moved.current = false;
        if (e.pointerType === "mouse" && !e.button) drag.current = { x: e.clientX, from: e.currentTarget.scrollLeft };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        if (Math.abs(dx) > 4 && !moved.current) {
          moved.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (moved.current) e.currentTarget.scrollLeft = d.from - dx;
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerLeave={end}
      onClickCapture={(e) => moved.current && (e.preventDefault(), e.stopPropagation())}
      onDragStart={(e) => e.preventDefault()}
    >
      {children}
    </ul>
  );
};

export const Slider = ({ label, shown, className = "", ...props }) => (
  <label className={`block ${className}`}>
    <span className="flex justify-between gap-4 text-label">
      <span>{label}</span>
      <span className="tabular-nums">{shown}</span>
    </span>
    <input type="range" className="h-11 w-full cursor-pointer accent-accentText" {...props} />
  </label>
);

// A text choice inside a demo: the chosen one is ink, the rest step back
export const choice = (on) => `tl ${on ? "text-ink !decoration-2" : "text-stone decoration-stone/40"}`;
