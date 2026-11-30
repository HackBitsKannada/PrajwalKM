import { useEffect, useRef } from "react";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { gsap } from "../../lib/gsap";
import { NAVIGATE_EVENT, clamp, type NavigateDetail } from "../../lib/motion";

/** A soft vignette pulse while moving between sections (a cinematic "cut"). Never blocks input. */
export default function PageVeil() {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionProfile();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    let timeline: gsap.core.Timeline | null = null;

    const onNavigate = (event: Event) => {
      const detail = (event as CustomEvent<NavigateDetail>).detail;
      const duration = clamp(detail?.duration ?? 1, 0.6, 1.8);
      timeline?.kill();
      timeline = gsap
        .timeline()
        .to(el, { opacity: 0.4, duration: duration * 0.35, ease: "power1.out" })
        .to(el, { opacity: 0, duration: duration * 0.65, ease: "power1.inOut" });
    };

    window.addEventListener(NAVIGATE_EVENT, onNavigate);
    return () => {
      window.removeEventListener(NAVIGATE_EVENT, onNavigate);
      timeline?.kill();
      gsap.set(el, { opacity: 0 });
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] opacity-0"
      style={{
        background:
          "radial-gradient(ellipse at center, rgba(5,5,8,0) 30%, rgba(5,5,8,0.9) 100%), linear-gradient(90deg, rgba(168,85,247,0.08), transparent 30%, transparent 70%, rgba(0,183,255,0.08))",
      }}
    />
  );
}
