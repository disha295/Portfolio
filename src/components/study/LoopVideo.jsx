import { useEffect, useRef, useState } from "react";
import useReducedMotion from "./useReducedMotion";

// Muted looping clip with a pause button. Pauses offscreen, and stays paused under reduced motion.
const LoopVideo = ({ src, poster, label, className = "" }) => {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const stopped = useRef(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    v.muted = true;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !reduced && !stopped.current) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);

  const toggle = () => {
    const v = ref.current;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="relative h-full">
      <video
        ref={ref}
        src={src}
        poster={poster}
        aria-label={label}
        muted
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className={`block h-full w-full object-cover ${className}`}
      />
      <button type="button" onClick={toggle} className="btn-ghost absolute right-4 top-4 !min-h-[44px] active:scale-[0.97]">
        {playing ? "Pause video" : "Play video"}
      </button>
    </div>
  );
};

export default LoopVideo;
