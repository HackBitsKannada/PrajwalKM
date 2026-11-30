import { useEffect, useRef } from "react";
import { ScrollTrigger } from "../../lib/gsap";

/** Thin neon bar at the top showing how far down the page you are. */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        bar.style.transform = `scaleX(${self.progress.toFixed(4)})`;
      },
    });

    return () => trigger.kill();
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[55] h-[2px]">
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-neon-purple via-neon-blue to-neon-green"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
