import { useEffect, useRef } from "react";
import { useMotionProfile } from "../../hooks/useMotionProfile";
import { INTERACTIVE_SELECTOR } from "../../lib/motion";

/**
 * Glowing ring that eases after the mouse and reacts to interactive elements.
 * Desktop mouse only; the native cursor stays visible; never rendered on touch or with reduced motion.
 */
export default function CustomCursor() {
  const { finePointer, reduced } = useMotionProfile();
  const enabled = finePointer && !reduced;
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ringRef.current;
    if (!enabled || !root) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let shown = false;
    let pressed = false;
    let interactive = false;

    const setState = () => {
      root.dataset.state = !shown ? "hidden" : pressed ? "press" : interactive ? "hover" : "default";
    };

    // Only loops while the ring is still catching up with the mouse.
    const step = () => {
      raf = 0;
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      root.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
        raf = requestAnimationFrame(step);
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!shown) {
        shown = true;
        x = targetX;
        y = targetY;
        setState();
      }
      kick();
    };
    const onOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const target = event.target;
      interactive = target instanceof Element && target.closest(INTERACTIVE_SELECTOR) !== null;
      setState();
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pressed = true;
      setState();
    };
    const onUp = () => {
      pressed = false;
      setState();
    };
    const onLeave = () => {
      shown = false;
      setState();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div ref={ringRef} aria-hidden="true" data-state="hidden" className="pkm-cursor">
      <span className="pkm-cursor-inner" />
    </div>
  );
}
