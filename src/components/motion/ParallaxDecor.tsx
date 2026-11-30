import { useEffect, useRef } from "react";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { ACCENT } from "../../lib/accent";
import { gsap } from "../../lib/gsap";
import type { Accent } from "../../config/skills";

type Shape = "orb" | "ring" | "dots" | "cross";

interface DecorItem {
  id: string;
  shape: Shape;
  accent: Accent;
  /** position as % of the whole page height */
  top: string;
  left?: string;
  right?: string;
  size: number;
  /** how strongly it moves with scroll (0.4 slow/far, 1.6 fast/near) */
  depth: number;
  /** kept on low-power devices */
  essential: boolean;
  dashed?: boolean;
}

const ITEMS: readonly DecorItem[] = [
  { id: "orb-1", shape: "orb", accent: "purple", top: "8%", left: "-10%", size: 520, depth: 0.5, essential: true },
  { id: "ring-1", shape: "ring", accent: "blue", top: "15%", right: "-6%", size: 340, depth: 1.1, essential: true, dashed: true },
  { id: "cross-1", shape: "cross", accent: "green", top: "24%", left: "7%", size: 28, depth: 1.6, essential: false },
  { id: "orb-2", shape: "orb", accent: "blue", top: "36%", right: "-12%", size: 600, depth: 0.45, essential: true },
  { id: "dots-1", shape: "dots", accent: "green", top: "45%", left: "4%", size: 120, depth: 1.4, essential: false },
  { id: "ring-2", shape: "ring", accent: "purple", top: "58%", left: "-8%", size: 300, depth: 0.9, essential: false },
  { id: "orb-3", shape: "orb", accent: "purple", top: "70%", right: "-10%", size: 560, depth: 0.5, essential: true },
  { id: "cross-2", shape: "cross", accent: "blue", top: "79%", right: "9%", size: 24, depth: 1.5, essential: false },
  { id: "ring-3", shape: "ring", accent: "green", top: "89%", right: "-5%", size: 260, depth: 1.0, essential: false, dashed: true },
];

function renderShape(item: DecorItem) {
  const a = ACCENT[item.accent];
  switch (item.shape) {
    case "orb":
      return (
        <div
          className="rounded-full"
          style={{
            width: item.size,
            height: item.size,
            background: `radial-gradient(closest-side, rgba(${a.rgb},0.14), transparent)`,
          }}
        />
      );
    case "ring":
      return (
        <div
          className={`rounded-full border ${a.border} ${item.dashed ? "border-dashed" : ""}`}
          style={{ width: item.size, height: item.size }}
        />
      );
    case "dots":
      return (
        <div
          style={{
            width: item.size,
            height: item.size,
            backgroundImage: `radial-gradient(rgba(${a.rgb},0.55) 1.2px, transparent 1.6px)`,
            backgroundSize: "18px 18px",
          }}
        />
      );
    case "cross":
      return (
        <div className={`relative ${a.text}`} style={{ width: item.size, height: item.size }}>
          <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current opacity-60" />
          <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current opacity-60" />
        </div>
      );
  }
}

/**
 * Decorative depth layer that drifts at different speeds while you scroll.
 * Low-power: fewer elements, half the movement, no idle floating. Reduced motion: static.
 */
export default function ParallaxDecor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { reduced, lowPower } = useMotionProfile();

  const items = ITEMS.filter((item) => !lowPower || item.essential);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;

    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => {
        const depth = Number(el.dataset.depth ?? "1");
        const amplitude = depth * (lowPower ? 40 : 90);
        gsap.fromTo(
          el,
          { y: amplitude },
          {
            y: -amplitude,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [reduced, lowPower]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-[5] overflow-hidden"
    >
      {items.map((item) => (
        <div
          key={item.id}
          data-depth={item.depth}
          className="absolute"
          style={{ top: item.top, left: item.left, right: item.right }}
        >
          <div className={!reduced && !lowPower && !item.essential ? "animate-float-slow" : undefined}>
            {renderShape(item)}
          </div>
        </div>
      ))}
    </div>
  );
}
