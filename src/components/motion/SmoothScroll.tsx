import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "../../styles/motion.css";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { gsap, ScrollTrigger } from "../../lib/gsap";
import { NAV_OFFSET, clamp, dispatchNavigate } from "../../lib/motion";

export interface ScrollToOptions {
  offset?: number;
  /** seconds (smooth scrolling only) */
  duration?: number;
}
type ScrollTarget = number | HTMLElement;

interface SmoothScrollApi {
  scrollTo: (target: ScrollTarget, options?: ScrollToOptions) => void;
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Fallback used on touch devices / reduced motion: the browser's own scrolling. */
function nativeScrollTo(target: ScrollTarget, options: ScrollToOptions = {}): void {
  const top =
    typeof target === "number"
      ? target + (options.offset ?? 0)
      : target.getBoundingClientRect().top + window.scrollY + (options.offset ?? 0);
  window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

const SmoothScrollContext = createContext<SmoothScrollApi>({ scrollTo: nativeScrollTo });

/** Scroll programmatically. Uses Lenis when active, native scrolling otherwise. */
export function useSmoothScroll(): SmoothScrollApi {
  return useContext(SmoothScrollContext);
}

function focusTarget(target: HTMLElement): void {
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.style.outline = "none";
  }
  target.focus({ preventScroll: true });
}

interface SmoothScrollProps {
  /** true while the intro overlay is up: scrolling is paused */
  locked: boolean;
  children: ReactNode;
}

export default function SmoothScroll({ locked, children }: SmoothScrollProps) {
  const { reduced, finePointer, lowPower } = useMotionProfile();
  // Lenis only helps (and is only needed) with a mouse wheel. Touch keeps native scrolling.
  const enabled = finePointer && !reduced;

  const lenisRef = useRef<Lenis | null>(null);
  const lockedRef = useRef(locked);

  useEffect(() => {
    lockedRef.current = locked;
    const lenis = lenisRef.current;
    if (!lenis) return;
    if (locked) lenis.stop();
    else lenis.start();
  }, [locked]);

  // Lenis + ScrollTrigger (official integration pattern)
  useEffect(() => {
    if (!enabled) return;

    const lenis = new Lenis({
      duration: lowPower ? 0.9 : 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    if (lockedRef.current) lenis.stop();

    lenis.on("scroll", () => ScrollTrigger.update());
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Let a scrollable textarea scroll itself instead of the page.
    const onWheelCapture = (event: WheelEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const area = target.closest("textarea");
      if (area && area.scrollHeight > area.clientHeight) event.stopPropagation();
    };
    document.addEventListener("wheel", onWheelCapture, { capture: true, passive: true });

    return () => {
      document.removeEventListener("wheel", onWheelCapture, { capture: true });
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      if (lenisRef.current === lenis) lenisRef.current = null;
    };
  }, [enabled, lowPower]);

  // Keep trigger positions correct after fonts load and when the page height changes.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const refresh = () => {
      if (!cancelled) ScrollTrigger.refresh();
    };

    void document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            window.clearTimeout(timer);
            timer = window.setTimeout(refresh, 150);
          })
        : null;
    observer?.observe(document.body);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
      observer?.disconnect();
    };
  }, []);

  // In-page anchors: smooth Lenis scroll + URL/back-button support. Everything else is untouched.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const origin = event.target;
      if (!(origin instanceof Element)) return;

      const anchor = origin.closest<HTMLAnchorElement>("a[href^='#']");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const hash = anchor.getAttribute("href") ?? "";
      if (hash.length < 2) return;
      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        /* keep the raw id */
      }
      const target = document.getElementById(id);
      if (!target) return;

      const lenis = lenisRef.current;
      if (!lenis) {
        // Touch / reduced motion: the browser scrolls and updates the URL itself.
        if (!prefersReducedMotion()) dispatchNavigate({ id, duration: 0.9 });
        return;
      }

      const distance = Math.abs(target.getBoundingClientRect().top - NAV_OFFSET);
      const duration = clamp(0.9 + distance / 3500, 1, 2.2);

      event.preventDefault();
      dispatchNavigate({ id, duration });
      lenis.scrollTo(target, { offset: -NAV_OFFSET, duration });
      if (window.location.hash !== hash) window.history.pushState(null, "", hash);
      focusTarget(target);
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const api = useMemo<SmoothScrollApi>(
    () => ({
      scrollTo: (target, options = {}) => {
        const lenis = lenisRef.current;
        if (!lenis) {
          nativeScrollTo(target, options);
          return;
        }
        lenis.scrollTo(target, { offset: options.offset ?? 0, duration: options.duration ?? 1.4 });
      },
    }),
    [],
  );

  return <SmoothScrollContext.Provider value={api}>{children}</SmoothScrollContext.Provider>;
}
