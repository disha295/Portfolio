import { useEffect, useRef } from "react";
import useInView from "../../interaction/useInView";

// The pieces every project page is built from: a tinted page, big sentences, huge media.

export const useTint = (slug) =>
  useEffect(() => {
    document.documentElement.dataset.tint = slug;
    return () => delete document.documentElement.dataset.tint;
  }, [slug]);

export const Out = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer" className="name">
    {children}
  </a>
);

export const Ink = ({ children }) => <span className="text-ink">{children}</span>;

const Words = ({ children }) => children && <div className="mt-8 max-w-[62ch] space-y-4">{children}</div>;

export const Opening = ({ title, children }) => (
  <header className="gutter pb-16 pt-16 lg:pb-24 lg:pt-28">
    <h1 className="max-w-[17em] text-big text-stone">{title}</h1>
    <Words>{children}</Words>
  </header>
);

export const Say = ({ id, title, children, className = "" }) => (
  <div className={`gutter ${className}`}>
    <h2 id={id} className="max-w-[17em] scroll-mt-10 text-big text-stone">{title}</h2>
    <Words>{children}</Words>
  </div>
);

// Slow uncover. The unclipped wrapper is what gets observed.
export const Uncover = ({ children, className = "" }) => {
  const [ref, seen] = useInView({ once: true, threshold: 0.1 });
  return (
    <div ref={ref} className={className}>
      <div className="reveal" data-seen={seen}>{children}</div>
    </div>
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
      className="gutter flex cursor-grab select-none scroll-px-5 items-start gap-4 overflow-x-auto overscroll-x-contain py-2 [scrollbar-width:thin] focus-visible:-outline-offset-4 active:cursor-grabbing sm:scroll-px-8 lg:scroll-px-12"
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

// One screen in a Strip: all the same height on a wide page, full width on a phone
export const Shot = ({ img, alt, w, h, note, onOpen }) => {
  const pic = <img src={`/media/${img}.webp`} alt={onOpen ? `${alt}. Open larger.` : alt} width={w} height={h} loading="lazy" draggable="false" className="block h-auto w-full lg:h-[min(68vh,40rem)] lg:w-auto lg:max-w-none" />;
  return (
    <li className="w-[86vw] shrink-0 lg:w-auto">
      {onOpen ? (
        <button type="button" onClick={onOpen} className="block w-full cursor-zoom-in focus-visible:-outline-offset-4">{pic}</button>
      ) : (
        pic
      )}
      {note && <p className="mt-3 max-w-[46ch] text-stone lg:w-0 lg:min-w-full">{note}</p>}
    </li>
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
