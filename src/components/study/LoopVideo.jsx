import { useEffect, useRef, useState } from "react";
import useReducedMotion from "./useReducedMotion";

// Muted looping clip with a pause button. Stays paused when the visitor asks for reduced motion.
const LoopVideo = ({ src, poster, label }) => {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    const v = ref.current;
    v.muted = true;
    if (reduced) v.pause();
    else v.play().catch(() => {});
  }, [reduced]);

  const toggle = () => {
    const v = ref.current;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  return (
    <div className="relative">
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
        className="block aspect-video w-full rounded-lg object-cover"
      />
      <button type="button" onClick={toggle} className="btn-ghost absolute bottom-3 right-3 !min-h-[44px]">
        {playing ? "Pause video" : "Play video"}
      </button>
    </div>
  );
};

export default LoopVideo;
