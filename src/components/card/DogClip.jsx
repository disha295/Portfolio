import { useRef, useState } from "react";

const DogClip = () => {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [autoPlay] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const toggle = () => (video.current.paused ? video.current.play() : video.current.pause());
  return (
    <figure>
      <video
        ref={video}
        src="/media/dog.mp4"
        autoPlay={autoPlay}
        muted
        loop
        playsInline
        preload="metadata"
        width="960"
        height="540"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        aria-label="Animated clip of a woman typing on a laptop while a fluffy white dog rests beside the desk"
        className="h-auto w-full rounded-lg"
      />
      <button type="button" onClick={toggle} className="mt-2 min-h-[44px] rounded-full border border-ink px-5 text-sm font-semibold">
        {playing ? "Pause clip" : "Play clip"}
      </button>
    </figure>
  );
};

export default DogClip;
