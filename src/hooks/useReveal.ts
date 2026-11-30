import { useLayoutEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "../lib/gsap";
import { useReducedMotion } from "./useReducedMotion";

interface RevealOptions {
  /** Elements inside the ref'd container that fade/slide in when scrolled into view */
  selector?: string;
  y?: number;
  stagger?: number;
  /** Re-run the reveal when these change (e.g. a filter) */
  deps?: readonly unknown[];
}

/**
 * ScrollTrigger-powered reveals.
 *  - [data-reveal] elements fade and rise in, staggered when several enter together.
 *  - [data-split] headings (see SplitText) reveal word by word.
 * Reduced motion: nothing is hidden or animated.
 */
export function useReveal<T extends HTMLElement>(options: RevealOptions = {}): RefObject<T> {
  const { selector = "[data-reveal]", y = 28, stagger = 0.09, deps = [] } = options;
  const ref = useRef<T>(null);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reduced) return;

    const targets = Array.from(root.querySelectorAll<HTMLElement>(selector));
    const splits = Array.from(root.querySelectorAll<HTMLElement>("[data-split]"));
    if (targets.length === 0 && splits.length === 0) return;

    // Elements entering at (almost) the same moment get a cascading delay.
    let queueIndex = 0;
    let queueTimer = 0;
    const nextDelay = (): number => {
      const delay = queueIndex * stagger;
      queueIndex += 1;
      window.clearTimeout(queueTimer);
      queueTimer = window.setTimeout(() => {
        queueIndex = 0;
      }, 140);
      return delay;
    };

    const ctx = gsap.context(() => {
      targets.forEach((target) => {
        gsap.set(target, { opacity: 0, y });
        let played = false;
        const play = () => {
          if (played) return;
          played = true;
          gsap.to(target, {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: "power3.out",
            delay: nextDelay(),
            clearProps: "opacity,transform",
          });
        };
        // onLeave too: if the page loads/jumps past an element it must still appear.
        ScrollTrigger.create({ trigger: target, start: "top 90%", once: true, onEnter: play, onLeave: play });
      });

      splits.forEach((heading) => {
        const words = Array.from(heading.querySelectorAll<HTMLElement>(".split-inner"));
        if (words.length === 0) return;
        gsap.set(words, { yPercent: 115 });
        let played = false;
        const play = () => {
          if (played) return;
          played = true;
          gsap.to(words, {
            yPercent: 0,
            duration: 0.95,
            ease: "power4.out",
            stagger: 0.05,
            clearProps: "transform",
          });
        };
        ScrollTrigger.create({ trigger: heading, start: "top 90%", once: true, onEnter: play, onLeave: play });
      });
    }, root);

    return () => {
      window.clearTimeout(queueTimer);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, selector, y, stagger, ...deps]);

  return ref;
}
