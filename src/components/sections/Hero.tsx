import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { measureAnchor, sameAnchor, type HeroAnchor } from "../../canvas/anchor";
import HoloFallback from "../ui/HoloFallback";
import { hero, type HeroAction } from "../../config/hero";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { isWebGLAvailable } from "../../lib/webgl";

// Three.js lives in its own chunk so the intro and text paint first.
const HoloScene = lazy(() => import("../../canvas/HoloScene"));

interface HeroProps {
  /** true while the cinematic intro overlay is on screen */
  introActive: boolean;
}

const ACTION_CLASSES: Record<HeroAction["variant"], string> = {
  primary: "btn-primary",
  ghost: "btn-ghost",
  hacker: "btn-hacker",
};

export default function Hero({ introActive }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const { reduced, lowPower } = useMotionProfile();
  const isMobile = useIsMobile();
  const webgl = useMemo(() => isWebGLAvailable(), []);

  const [sceneMounted, setSceneMounted] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneFailed, setSceneFailed] = useState(false);
  const [anchor, setAnchor] = useState<HeroAnchor | null>(null);

  const handleReady = useCallback(() => setSceneReady(true), []);
  const handleFail = useCallback(() => setSceneFailed(true), []);

  // Mount the 3D scene once the intro is out of the way (it then stays mounted, just paused during a replay).
  useEffect(() => {
    if (!introActive && webgl) setSceneMounted(true);
  }, [introActive, webgl]);

  // Warm the lazy chunk during the intro so the core appears quickly afterwards.
  useEffect(() => {
    if (!webgl) return;
    const id = window.setTimeout(() => {
      void import("../../canvas/HoloScene");
    }, 1500);
    return () => window.clearTimeout(id);
  }, [webgl]);

  // Tell the 3D scene where the core zone is (portrait: above the text, landscape: beside it).
  useEffect(() => {
    const root = rootRef.current;
    const zone = zoneRef.current;
    if (!root || !zone) return;

    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const next = measureAnchor(zone, root);
        setAnchor((previous) => (previous && sameAnchor(previous, next) ? previous : next));
      });
    };

    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(zone);
    observer?.observe(root);
    window.addEventListener("orientationchange", update);

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  // Text entrance: waits for the intro, instant for reduced motion.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      if (introActive) {
        gsap.set("[data-hero]", { opacity: 0, y: 24 });
        return;
      }
      if (reduced) {
        gsap.set("[data-hero]", { opacity: 1, y: 0 });
        return;
      }
      gsap.fromTo(
        "[data-hero]",
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12, delay: 0.1 },
      );
    }, root);

    return () => ctx.revert();
  }, [introActive, reduced]);

  const showScene = webgl && sceneMounted && !sceneFailed;
  const sceneVisible = sceneReady && !sceneFailed;

  const titleWords = hero.title.split(" ");
  const lastWord = titleWords[titleWords.length - 1];
  const leadingWords = titleWords.slice(0, -1).join(" ");

  return (
    <section id="home" ref={rootRef} aria-label="Introduction" className="hero-section">
      {/* Interactive 3D core (full-bleed canvas behind the text) */}
      {showScene && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-1000 ${
            sceneVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <Suspense fallback={null}>
            <HoloScene
              reducedMotion={reduced}
              isMobile={isMobile}
              lowPower={lowPower}
              paused={introActive}
              anchor={anchor}
              onReady={handleReady}
              onFail={handleFail}
            />
          </Suspense>
        </div>
      )}

      {/* Text overlay (lets pointer events through to the 3D core; only the buttons catch them) */}
      <div className="container-page hero-inner">
        {/* Reserved space for the core. Also hosts the static fallback. */}
        <div ref={zoneRef} aria-hidden="true" className="hero-zone">
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ${
              sceneVisible ? "opacity-0" : "opacity-100"
            }`}
          >
            <HoloFallback />
          </div>
        </div>

        <div className="hero-copy">
          <p data-hero className="eyebrow hero-eyebrow inline-flex items-center gap-2 opacity-0">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 animate-glow-pulse rounded-full bg-neon-green shadow-glow-green"
            />
            {hero.eyebrow}
          </p>

          <div data-hero className="max-w-full opacity-0">
            <h1 className="hero-title whitespace-nowrap">
              {leadingWords && <span className="text-ink text-glow-purple">{leadingWords} </span>}
              <span className="text-gradient-neon">{lastWord}</span>
            </h1>
          </div>

          <div
            data-hero
            className="hero-roles font-mono text-[0.7rem] tracking-[0.22em] text-ink/90 opacity-0 sm:text-sm"
          >
            {hero.roles.map((role, index) => (
              <span key={role} className="flex items-center gap-3">
                {index > 0 && (
                  <span aria-hidden="true" className="hidden text-neon-purple sm:inline">
                    |
                  </span>
                )}
                <span>{role}</span>
              </span>
            ))}
          </div>

          <p
            data-hero
            className="hero-tagline font-display text-xs tracking-[0.28em] text-mist opacity-0 sm:text-sm"
          >
            {hero.tagline}
          </p>

          <div data-hero className="hero-actions-wrap w-full opacity-0 sm:w-auto">
            <div className="hero-actions mx-auto sm:mx-0">
              {hero.actions.map((action) => (
                <a key={action.id} href={`#${action.target}`} className={ACTION_CLASSES[action.variant]}>
                  {action.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
