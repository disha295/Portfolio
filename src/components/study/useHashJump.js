import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Pages are lazy loaded and the app scrolls to the top on arrival, so jump after both,
// and once more when late content has settled, unless the visitor has already moved.
export default function useHashJump() {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    let live = true;
    const stop = () => (live = false);
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    events.forEach((e) => addEventListener(e, stop, { passive: true }));
    const jump = () => live && document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    const timers = [60, 350, 900].map((ms) => setTimeout(jump, ms));
    document.fonts.ready.then(() => requestAnimationFrame(jump));
    return () => {
      stop();
      timers.forEach(clearTimeout);
      events.forEach((e) => removeEventListener(e, stop));
    };
  }, [hash, key]);
}
