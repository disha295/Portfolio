import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import Strip from "./Strip";
import { clauses, projects, short } from "./content";

// Same query as home.css: media sits under each name instead of beside the sentence
const SMALL = "(max-width: 820px), (hover: none) and (max-width: 1100px)";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isProject = (k) => Object.hasOwn(projects, k);

const useMedia = (query) => {
  const [match, setMatch] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const update = () => setMatch(mq.matches);
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return match;
};

// The picture under a name (phone layout), uncovered once it scrolls into view
const Shot = ({ slug, onOpen }) => {
  const box = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  const image = projects[slug].peek[0];
  return (
    <a ref={box} className="home-shot" data-shot={slug} href={`#${slug}`} tabIndex={-1} aria-hidden="true" onClick={onOpen}>
      <img className="reveal" data-seen={seen} src={image.src} width={image.w} height={image.h} alt="" />
    </a>
  );
};

const Sentence = () => {
  const small = useMedia(SMALL);
  const location = useLocation();
  const [peek, setPeek] = useState(null);
  const [open, setOpen] = useState(null);
  const [scrolled, setScrolled] = useState(null);
  const panel = useRef(null);
  const names = useRef({});
  // What is open right now, for timers and listeners that outlive a render
  const state = useRef({ key: null, opener: null, top: 0, timer: 0, frame: 0, hide: 0, closing: false });

  const show = (k) => {
    if (small) return;
    clearTimeout(state.current.hide);
    setPeek(k);
  };
  const hideLater = () => {
    clearTimeout(state.current.hide);
    state.current.hide = setTimeout(() => setPeek(null), 350);
  };

  const reset = useCallback(() => {
    const s = state.current;
    clearTimeout(s.timer);
    cancelAnimationFrame(s.frame);
    s.key = null;
    s.closing = false;
    panel.current.classList.remove("is-moving");
    panel.current.style.height = "0px";
    flushSync(() => setOpen(null));
  }, []);

  const openProject = useCallback((k, from) => {
    const s = state.current;
    const el = panel.current;
    if (s.key === k && !s.closing) {
      el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      return;
    }
    const name = names.current[k];
    const before = name.getBoundingClientRect().top;
    const switching = s.key !== null;
    if (switching) reset();
    s.key = k;
    clearTimeout(s.hide);
    flushSync(() => {
      setPeek(null);
      setOpen(k);
    });
    // If a panel above closed, keep the chosen name where it was
    if (switching) window.scrollBy(0, name.getBoundingClientRect().top - before);
    s.opener = from || name;
    s.top = s.opener.getBoundingClientRect().top;
    const height = el.firstElementChild.offsetHeight;
    const goal = el.getBoundingClientRect().top + window.scrollY;
    const done = () => {
      el.style.height = "auto";
      el.classList.remove("is-moving");
    };
    el.focus({ preventScroll: true });
    if (reduced()) {
      done();
      window.scrollTo(0, goal);
      return;
    }
    el.style.height = "0px";
    void el.offsetHeight;
    el.classList.add("is-moving");
    el.style.height = `${height}px`;
    // Scroll in step with the growing panel, unless the reader takes over
    const y0 = window.scrollY;
    const t0 = performance.now();
    let stop = false;
    for (const type of ["wheel", "touchstart"]) window.addEventListener(type, () => (stop = true), { once: true, passive: true });
    const step = (t) => {
      if (stop || s.key !== k) return;
      const q = Math.min(1, Math.max(0, (t - t0) / 900));
      window.scrollTo(0, y0 + (goal - y0) * (1 - (1 - q) ** 3));
      if (q < 1) s.frame = requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
    s.timer = setTimeout(done, 950);
  }, [reset]);

  // Closes to the same spot: the name (or link) that opened it ends where it was on screen
  const close = useCallback(() => {
    const s = state.current;
    const el = panel.current;
    if (!s.key || s.closing) return;
    s.closing = true;
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    const { opener, top } = s;
    const finish = () => {
      reset();
      window.scrollBy(0, opener.getBoundingClientRect().top - top);
      opener.focus({ preventScroll: true });
    };
    clearTimeout(s.timer);
    cancelAnimationFrame(s.frame);
    if (reduced()) return finish();
    el.style.height = `${el.offsetHeight}px`;
    void el.offsetHeight;
    el.classList.add("is-moving");
    window.scrollTo({ top: Math.max(0, opener.getBoundingClientRect().top + window.scrollY - top), behavior: "smooth" });
    el.style.height = "0px";
    s.timer = setTimeout(finish, 950);
  }, [reset]);

  const pick = (k) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.history.replaceState(window.history.state, "", `#${k}`);
    // A tap on the picture returns to the name above it
    openProject(k, e.currentTarget.classList.contains("home-shot") ? names.current[k] : e.currentTarget);
  };

  // Deep links: /#slug opens a project, /#work and / go back to the sentence
  useEffect(() => {
    let live = true;
    const k = location.hash.slice(1);
    if (isProject(k)) document.fonts.ready.then(() => live && openProject(k));
    else {
      if (state.current.key) reset();
      if (k === "work") window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
    }
    return () => {
      live = false;
    };
  }, [location.key, location.hash, openProject, reset]);

  useEffect(() => {
    const escape = (e) => e.key === "Escape" && !e.defaultPrevented && close();
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [close]);

  useEffect(() => {
    const s = state.current;
    return () => {
      clearTimeout(s.timer);
      clearTimeout(s.hide);
      cancelAnimationFrame(s.frame);
      s.key = null;
    };
  }, []);

  // With a mouse, the page is never half empty: Angstrom shows after a moment
  useEffect(() => {
    if (small) {
      setPeek(null);
      return;
    }
    if (window.location.hash || !matchMedia("(hover: hover)").matches) return;
    const timer = setTimeout(() => setPeek((p) => p ?? (state.current.key ? null : "angstrom")), 900);
    return () => clearTimeout(timer);
  }, [small]);

  // On phones the background follows the picture you are looking at
  useEffect(() => {
    if (!small) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const mid = window.innerHeight * 0.5;
      let found = null;
      if (window.scrollY > 40)
        for (const el of document.querySelectorAll("[data-shot]")) {
          const r = el.getBoundingClientRect();
          if (r.top - 120 < mid && r.bottom + 60 > mid) found = el.dataset.shot;
        }
      setScrolled(found);
    };
    const scroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", scroll);
      cancelAnimationFrame(frame);
      setScrolled(null);
    };
  }, [small]);

  const tint = small ? open ?? scrolled : peek ?? open;
  useEffect(() => {
    if (tint) document.documentElement.dataset.tint = tint;
    else delete document.documentElement.dataset.tint;
    return () => delete document.documentElement.dataset.tint;
  }, [tint]);

  const project = open && projects[open];

  return (
    <div className="home-work" id="work">
      <section className={`home-hero ${peek ? "is-peeking" : ""}`} aria-label="Projects">
        <div className="home-sentence text-big text-stone">
          <h1 className="home-h1">
            {clauses.map(([before, slug, after], i) => (
              <span className="home-clause" style={{ order: i * 2 }} key={slug}>
                {before}
                <a
                  ref={(el) => (names.current[slug] = el)}
                  className={`name ${peek === slug ? "is-on" : ""}`}
                  data-slug={slug}
                  href={`#${slug}`}
                  aria-expanded={open === slug}
                  aria-controls="home-panel"
                  onClick={pick(slug)}
                  // Move, not enter: a name scrolling under a resting pointer must not take over
                  onPointerMove={(e) => e.pointerType !== "touch" && show(slug)}
                  onPointerLeave={() => state.current.key && hideLater()}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(slug)}
                  onBlur={hideLater}
                >
                  {short[slug] ?? projects[slug].name}
                </a>
                {after}{" "}
                {small && <Shot slug={slug} onOpen={pick(slug)} />}
              </span>
            ))}
          </h1>
        </div>
        <p className="home-after gutter">
          {small ? "Tap a name or a picture to look closer." : "Point at a name to see it, open it to look closer."}
        </p>
        {!small && (
          <div className="home-peek" aria-hidden="true">
            {Object.entries(projects).map(([k, p]) => (
              <div key={k} className={peek === k ? "is-on" : ""}>
                {p.peek.map((image) => (
                  <img key={image.src} src={image.src} width={image.w} height={image.h} alt="" />
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* One panel. On phones CSS order places it right under the name that opened it. */}
      <section ref={panel} id="home-panel" className="home-panel text-base text-ink" tabIndex={-1} hidden={!open} aria-label={project?.name} style={{ order: clauses.findIndex(([, k]) => k === open) * 2 + 1 }}>
        {project && (
          <div className="home-inner" key={open}>
            <Strip name={project.name} items={project.strip} />
            <div className="home-words gutter">
              <div>
                <h2 className="font-semibold">{project.name}</h2>
                <p>{project.text}</p>
              </div>
              <div className="home-acts">
                <Link className="tl" to={`/work/${open}`}>Read and try it</Link>
                <a className="tl" href={project.link[1]} target="_blank" rel="noreferrer">{project.link[0]}</a>
                <button type="button" className="tl" onClick={close}>Close</button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Sentence;
