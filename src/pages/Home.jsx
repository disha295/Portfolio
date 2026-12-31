import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AllWork from "../collection/AllWork";
import Intro from "../collection/Intro";
import Ruler from "../collection/Ruler";
import Skills from "../collection/Skills";
import StillLife from "../collection/StillLife";
import Story from "../collection/Story";
import { CollectionContext, createRegistry } from "../collection/context";
import { projects } from "../collection/data";
import Lessons from "../components/Lessons";
import Timeline from "../components/card/Timeline";
import "../collection/collection.css";

const Home = ({ palette }) => {
  const [registry] = useState(createRegistry);
  const [flat, setFlat] = useState(false); // true when there is no WebGL
  const host = useRef(null);
  const latest = useRef(palette);

  // Text and portrait paint first; three.js arrives after
  useEffect(() => {
    const control = new AbortController();
    registry.onLost = () => setFlat(true);
    const id = setTimeout(async () => {
      try {
        const { createCollection } = await import("../collection/engine");
        if (control.signal.aborted) return;
        const api = await createCollection(host.current, registry, latest.current, control.signal);
        if (!api) return;
        api.setTheme(latest.current);
        registry.api = api;
      } catch (error) {
        console.warn(error);
        setFlat(true);
      }
    }, 60);
    return () => {
      clearTimeout(id);
      control.abort();
      registry.api = null;
    };
  }, [registry]);

  // Layout effect, so the stage is redrawn inside the theme transition
  useLayoutEffect(() => {
    latest.current = palette;
    registry.api?.setTheme(palette);
  }, [palette, registry]);

  return (
    <CollectionContext value={registry}>
      <div className={`collection${flat ? " is-flat" : ""}`}>
        <div ref={host} className="collection-canvas" aria-hidden="true" />
        <Intro />
        <StillLife flat={flat} />
        <div id="work">
          {projects.map((p, i) => (
            <Story key={p.slug} project={p} first={i === 0} flat={flat} />
          ))}
          <Ruler />
        </div>
        <AllWork />
        <section className="experience gutter" aria-labelledby="h-experience">
          <h2 id="h-experience" className="text-big">Experience</h2>
          <Timeline />
        </section>
        <Skills flat={flat} />
        <Lessons />
        <section className="closing gutter" aria-labelledby="h-closing">
          <h2 id="h-closing" className="text-big">Check me against your job</h2>
          <p>Paste a job description and see which of my work answers each requirement.</p>
          <p className="links">
            <Link className="btn-primary" to="/match">Check my fit</Link>
            <a className="tl" href="/doc/DishaShetiya-Resume.pdf" target="_blank" rel="noreferrer">Resume</a>
            <a className="tl" href="mailto:dishetiya@gmail.com">dishetiya@gmail.com</a>
          </p>
        </section>
      </div>
    </CollectionContext>
  );
};

export default Home;
