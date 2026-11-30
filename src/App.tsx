import { lazy, memo, Suspense, useCallback, useEffect, useRef, useState } from "react";
import ReplayIntroButton from "./components/intro/ReplayIntroButton";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
import CustomCursor from "./components/motion/CustomCursor";
import MagneticController from "./components/motion/MagneticController";
import PageVeil from "./components/motion/PageVeil";
import ParallaxDecor from "./components/motion/ParallaxDecor";
import ScrollProgress from "./components/motion/ScrollProgress";
import SectionTransitions from "./components/motion/SectionTransitions";
import SmoothScroll from "./components/motion/SmoothScroll";
import SoundToggle from "./components/motion/SoundToggle";
import About from "./components/sections/About";
import Contact from "./components/sections/Contact";
import HackBits from "./components/sections/HackBits";
import Hero from "./components/sections/Hero";
import Journey from "./components/sections/Journey";
import Projects from "./components/sections/Projects";
import Sanna from "./components/sections/Sanna";
import Skills from "./components/sections/Skills";
import BackToTopButton from "./components/ui/BackToTopButton";
import { shouldShowIntro } from "./lib/introStorage";
import "./styles/responsive.css";

// Heavy or rarely-needed pieces are split into their own chunks.
const CinematicIntro = lazy(() => import("./components/intro/CinematicIntro"));
const ViewportLab = lazy(() => import("./dev/ViewportLab"));
const LayoutAudit = lazy(() => import("./dev/LayoutAudit"));

// Static pieces: memoised so the intro finishing doesn't re-render them.
const MemoNavbar = memo(Navbar);
const MemoFooter = memo(Footer);
const MemoParallaxDecor = memo(ParallaxDecor);
const MemoScrollProgress = memo(ScrollProgress);
const MemoPageVeil = memo(PageVeil);
const MemoSectionTransitions = memo(SectionTransitions);
const MemoBackToTop = memo(BackToTopButton);
const MemoSoundToggle = memo(SoundToggle);

const Sections = memo(function Sections() {
  return (
    <>
      <About />
      <Skills />
      <Projects />
      <Sanna />
      <HackBits />
      <Journey />
      <Contact />
    </>
  );
});

function readFlag(name: string): string | null {
  try {
    return new URLSearchParams(window.location.search).get(name);
  } catch {
    return null;
  }
}

function Site() {
  const [introActive, setIntroActive] = useState<boolean>(() => shouldShowIntro());
  const [audit] = useState<boolean>(() => readFlag("audit") === "1");
  const contentRef = useRef<HTMLDivElement>(null);

  // Keep the page behind the intro out of reach of keyboards and screen readers.
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    el.toggleAttribute("inert", introActive);
    if (introActive) el.setAttribute("aria-hidden", "true");
    else el.removeAttribute("aria-hidden");
  }, [introActive]);

  const handleFinish = useCallback(() => setIntroActive(false), []);
  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0 });
    setIntroActive(true);
  }, []);

  return (
    <SmoothScroll locked={introActive}>
      <div ref={contentRef} className="relative">
        <div className="bg-cinematic" aria-hidden="true" />
        <div className="bg-grid" aria-hidden="true" />
        <div className="vignette" aria-hidden="true" />
        <MemoParallaxDecor />

        <MemoScrollProgress />
        <MemoPageVeil />
        <MemoNavbar />

        <main id="main" tabIndex={-1} className="outline-none">
          <Hero introActive={introActive} />
          <Sections />
        </main>

        <MemoFooter />
        <MemoSectionTransitions />
        <MemoBackToTop />
        <MemoSoundToggle />
      </div>

      {introActive ? (
        <Suspense fallback={<div aria-hidden="true" className="fixed inset-0 z-[100] bg-void" />}>
          <CinematicIntro onFinish={handleFinish} />
        </Suspense>
      ) : (
        <ReplayIntroButton onReplay={handleReplay} />
      )}

      <MagneticController />
      <CustomCursor />

      {audit && (
        <Suspense fallback={null}>
          <LayoutAudit />
        </Suspense>
      )}
    </SmoothScroll>
  );
}

export default function App() {
  // ?lab=1 opens the Viewport Lab (testing tool); everything else is the normal site.
  if (readFlag("lab") === "1") {
    return (
      <Suspense fallback={null}>
        <ViewportLab />
      </Suspense>
    );
  }
  return <Site />;
}
