import { useEffect, useLayoutEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Work from "./pages/Work";
import CaseStudy from "./pages/CaseStudy";
import NotFound from "./pages/NotFound";
import Soon from "./pages/Soon";
import PalettePicker from "./components/PalettePicker";
import { applyPalette, defaultPalette } from "./data/palettes";

const App = () => {
  const { pathname } = useLocation();
  const [palette, setPalette] = useState(defaultPalette);
  useLayoutEffect(() => applyPalette(palette), [palette]);
  // Braces matter: newer Chrome returns a promise here, which React would treat as a cleanup
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar dark={pathname === "/"} />
      <main className="min-h-screen">
        <Routes>
          <Route path="/" element={<Home palette={palette} />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="/match" element={<Soon title="The Match" text="Not built yet. You'll paste a job description here and see the evidence for each requirement." />} />
          <Route path="/about" element={<Soon title="Model Card" text="Not built yet. Disha, documented like a model release." />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      {import.meta.env.VITE_REVIEW && <PalettePicker value={palette} onChange={setPalette} />}
    </>
  );
};

export default App;
