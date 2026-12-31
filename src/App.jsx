import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Navigate, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import CaseStudy from "./pages/CaseStudy";
import NotFound from "./pages/NotFound";
import projects from "./data/projects";
import { applyPalette, savedPalette } from "./data/palettes";

const Match = lazy(() => import("./pages/Match"));
const ModelCard = lazy(() => import("./pages/ModelCard"));
const BrilliantBuilders = lazy(() => import("./pages/studies/BrilliantBuilders"));
const Angstrom = lazy(() => import("./pages/studies/Angstrom"));
const Code = lazy(() => import("./pages/Code"));

const titles = { "/": "Disha Shetiya, AI engineer who designs", "/code": "Code", "/match": "Check me against your job", "/about": "About" };
const titleFor = (pathname) => {
  const path = pathname.replace(/(.)\/$/, "$1");
  const name = titles[path] ?? projects.find((p) => path === `/work/${p.slug}`)?.title ?? "Page not found";
  return path === "/" ? name : `${name} | Disha Shetiya`;
};

const App = () => {
  const { pathname, hash, key } = useLocation();
  const [palette, setPalette] = useState(savedPalette);
  useLayoutEffect(() => applyPalette(palette), [palette]);
  // Layout effect, so it runs before a page's own effects scroll to a #hash
  useLayoutEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
  // Pages load lazily: wait for the target of a #hash to exist, then land on it (and again once the page above it has settled)
  useEffect(() => {
    if (!hash) return;
    let frame = 0, again = 0, tries = 0, touched = false;
    const stop = () => (touched = true);
    const land = () => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    const look = () => {
      if (document.getElementById(decodeURIComponent(hash.slice(1)))) {
        land();
        again = setTimeout(() => !touched && land(), 700);
      } else if (tries++ < 180) frame = requestAnimationFrame(look);
    };
    look();
    const events = ["wheel", "touchstart", "keydown", "pointerdown"];
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(again);
      events.forEach((e) => window.removeEventListener(e, stop));
    };
  }, [pathname, hash, key]);
  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);

  const changePalette = (key, from) => {
    if (!document.startViewTransition || !from) return setPalette(key);
    const r = from.getBoundingClientRect();
    document.documentElement.style.setProperty("--tx", `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty("--ty", `${r.top + r.height / 2}px`);
    document.startViewTransition(() => flushSync(() => setPalette(key)));
  };

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Navbar palette={palette} onPalette={changePalette} />
      <main id="main" tabIndex={-1} key={pathname} className="page-in min-h-screen">
        <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home palette={palette} />} />
          <Route path="/work" element={<Navigate to="/" replace />} />
          <Route path="/work/brilliant-builders" element={<BrilliantBuilders />} />
          <Route path="/work/angstrom" element={<Angstrom />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="/code" element={<Code />} />
          <Route path="/match" element={<Match />} />
          <Route path="/about" element={<ModelCard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
};

export default App;
