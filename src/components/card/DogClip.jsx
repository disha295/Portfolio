import { useRef, useState } from "react";

const DogClip = ({ className = "" }) => {
  const video = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [autoPlay] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const toggle = () => (video.current.paused ? video.current.play() : video.current.pause());
  return (
    <div className="relative">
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
        className={`w-full object-cover ${className}`}
      />
      <button type="button" onClick={toggle} className="tl absolute bottom-3 right-3 bg-night px-4 text-label text-onNight">
        {playing ? "Pause clip" : "Play clip"}
      </button>
    </div>
  );
};

export default DogClip;
