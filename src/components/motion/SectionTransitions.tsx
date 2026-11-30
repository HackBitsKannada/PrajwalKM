import { useEffect } from "react";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { gsap, ScrollTrigger } from "../../lib/gsap";

/**
 * Scroll-linked section transitions:
 *  - a neon hairline draws across the top of every section as it arrives
 *  - the hero text drifts up and fades as you leave the hero (skipped on low-power devices)
 */
export default function SectionTransitions(): null {
  const { reduced, lowPower } = useMotionProfile();

  useEffect(() => {
    if (reduced) return;

    const sections = Array.from(document.querySelectorAll<HTMLElement>("main > section:not(#home)"));

    const ctx = gsap.context(() => {
      sections.forEach((section) => {
        section.style.setProperty("--line", "0");
        ScrollTrigger.create({
          trigger: section,
          start: "top 88%",
          end: "top 50%",
          scrub: true,
          onUpdate: (self) => section.style.setProperty("--line", self.progress.toFixed(3)),
        });
      });

      if (!lowPower) {
        const heroContent = document.querySelector<HTMLElement>("#home .container-page");
        if (heroContent) {
          gsap.to(heroContent, {
            yPercent: -12,
            opacity: 0.15,
            ease: "none",
            scrollTrigger: { trigger: "#home", start: "top top", end: "bottom top", scrub: true },
          });
        }
      }
    });

    return () => {
      ctx.revert();
      sections.forEach((section) => section.style.removeProperty("--line"));
    };
  }, [reduced, lowPower]);

  return null;
}
