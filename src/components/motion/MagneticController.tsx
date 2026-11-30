import { useEffect } from "react";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { clamp } from "../../lib/motion";

// Applies automatically to every site button. Add data-magnetic to opt in anything else.
const SELECTOR = ".btn-primary, .btn-ghost, .btn-hacker, [data-magnetic]";
const MARGIN = 28;
const MAX_OFFSET = 10;

interface MagnetState {
  x: number;
  y: number;
  tx: number;
  ty: number;
}

function isDisabled(el: HTMLElement): boolean {
  return el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true";
}

/**
 * Subtle magnetic pull for buttons, mouse only. Uses the CSS `translate` property so it never
 * conflicts with hover/active transforms, and its loop stops as soon as everything settles.
 */
export default function MagneticController(): null {
  const { finePointer, reduced, lowPower } = useMotionProfile();
  const enabled = finePointer && !reduced;

  useEffect(() => {
    if (!enabled) return;

    const strength = lowPower ? 0.18 : 0.3;
    const states = new Map<HTMLElement, MagnetState>();
    let active: HTMLElement | null = null;
    let raf = 0;

    const apply = (el: HTMLElement, s: MagnetState) => {
      el.style.setProperty("translate", `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`);
    };

    const step = () => {
      raf = 0;
      let moving = false;
      states.forEach((s, el) => {
        s.x += (s.tx - s.x) * 0.18;
        s.y += (s.ty - s.y) * 0.18;
        const settled = Math.abs(s.tx - s.x) < 0.05 && Math.abs(s.ty - s.y) < 0.05;
        if (settled) {
          if (s.tx === 0 && s.ty === 0) {
            el.style.removeProperty("translate");
            states.delete(el);
          } else {
            apply(el, s);
          }
          return;
        }
        apply(el, s);
        moving = true;
      });
      if (moving) raf = requestAnimationFrame(step);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const release = (el: HTMLElement) => {
      const s = states.get(el);
      if (!s) return;
      s.tx = 0;
      s.ty = 0;
      kick();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;

      const origin = event.target;
      let el = origin instanceof Element ? origin.closest<HTMLElement>(SELECTOR) : null;

      // Keep the pull going while the pointer is just outside the button.
      if (!el && active) {
        const r = active.getBoundingClientRect();
        const near =
          event.clientX >= r.left - MARGIN &&
          event.clientX <= r.right + MARGIN &&
          event.clientY >= r.top - MARGIN &&
          event.clientY <= r.bottom + MARGIN;
        if (near) el = active;
      }

      if (el !== active) {
        if (active) release(active);
        active = el;
      }
      if (!active || isDisabled(active)) return;

      const rect = active.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);

      let state = states.get(active);
      if (!state) {
        state = { x: 0, y: 0, tx: 0, ty: 0 };
        states.set(active, state);
      }
      state.tx = clamp(dx * strength, -MAX_OFFSET, MAX_OFFSET);
      state.ty = clamp(dy * strength, -MAX_OFFSET, MAX_OFFSET);
      kick();
    };

    const releaseActive = () => {
      if (active) release(active);
      active = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", releaseActive, { passive: true });
    document.documentElement.addEventListener("mouseleave", releaseActive);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", releaseActive);
      document.documentElement.removeEventListener("mouseleave", releaseActive);
      states.forEach((_, el) => el.style.removeProperty("translate"));
      states.clear();
    };
  }, [enabled, lowPower]);

  return null;
}
