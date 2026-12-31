import { useEffect, useRef, useState } from "react";

// [ref, inView]. once: stays true after the first time.
const useInView = ({ once = false, margin = "0px", threshold = 0.25 } = {}) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting && once) io.disconnect();
      },
      { rootMargin: margin, threshold }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [once, margin, threshold]);
  return [ref, inView];
};

export default useInView;
