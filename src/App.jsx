import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Routes, Route, useLocation } from "react-router-dom";
import Snap from "./interaction/Snap";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Work from "./pages/Work";
import CaseStudy from "./pages/CaseStudy";
import NotFound from "./pages/NotFound";
import projects from "./data/projects";
import { applyPalette, savedPalette } from "./data/palettes";

const Match = lazy(() => import("./pages/Match"));
const ModelCard = lazy(() => import("./pages/ModelCard"));
const BrilliantBuilders = lazy(() => import("./pages/studies/BrilliantBuilders"));
const Angstrom = lazy(() => import("./pages/studies/Angstrom"));
const Code = lazy(() => import("./pages/Code"));

const titles = { "/": "Disha Shetiya, AI engineer who designs", "/work": "Work", "/code": "Code", "/match": "Check me against your job", "/about": "About" };
const titleFor = (pathname) => {
  const path = pathname.replace(/(.)\/$/, "$1");
  const name = titles[path] ?? projects.find((p) => path === `/work/${p.slug}`)?.title ?? "Page not found";
  return path === "/" ? name : `${name} | Disha Shetiya`;
};

const App = () => {
  const { pathname } = useLocation();
  const [palette, setPalette] = useState(savedPalette);
  useLayoutEffect(() => applyPalette(palette), [palette]);
  // Braces matter: newer Chrome returns a promise here, which React would treat as a cleanup
  useEffect(() => {
    window.scrollTo(0, 0);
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
      <Snap />
      {pathname !== "/" && <div key={pathname} className="scan-line" />}
      <Navbar dark={pathname === "/"} palette={palette} onPalette={changePalette} />
      <main key={pathname} className={`min-h-screen ${pathname === "/" ? "" : "scan-in"}`}>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home palette={palette} />} />
          <Route path="/work" element={<Work />} />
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
