import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { Accent } from "../../config/skills";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { ACCENT } from "../../lib/accent";

interface HoloCardProps {
  accent?: Accent;
  className?: string;
  tilt?: boolean;
  children: ReactNode;
}

/**
 * Glass card with a neon border and lighting that follow the pointer, plus a subtle lift and tilt.
 * Mouse: tilt + glow follow the cursor. Touch: no tilt; the border and glow light up where you tap.
 */
export default function HoloCard({ accent = "purple", className = "", tilt = true, children }: HoloCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const touchTimer = useRef(0);
  const reduced = useReducedMotion();
  const style = ACCENT[accent];

  const setPointer = (el: HTMLDivElement, x: number, y: number) => {
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
  };

  const handleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType !== "mouse") return;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      setPointer(el, x, y);
      if (tilt && !reduced) {
        const rx = (y / rect.height - 0.5) * -5;
        const ry = (x / rect.width - 0.5) * 5;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
    });
  };

  const handleDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || event.pointerType === "mouse") return;
    const rect = el.getBoundingClientRect();
    setPointer(el, event.clientX - rect.left, event.clientY - rect.top);
    el.setAttribute("data-touch", "1");
    window.clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => el.removeAttribute("data-touch"), 900);
  };

  const handleLeave = () => {
    cancelAnimationFrame(frame.current);
    if (ref.current) ref.current.style.transform = "";
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      window.clearTimeout(touchTimer.current);
    },
    [],
  );

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerDown={handleDown}
      onPointerLeave={handleLeave}
      className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-deep/80 shadow-panel transition-[transform,translate,border-color] duration-200 ease-out hover:border-white/25 focus-within:border-white/25 [@media(hover:hover)]:hover:[translate:0_-4px] md:bg-deep/60 md:backdrop-blur-xl ${className}`}
    >
      {/* Soft lighting that follows the pointer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 group-data-[touch=1]:opacity-100"
        style={{
          background: `radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), rgba(${style.rgb},0.16), transparent 65%)`,
        }}
      />
      {/* Dynamic neon border: a 1px ring revealed only near the pointer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl opacity-40 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100 group-data-[touch=1]:opacity-100"
        style={{
          padding: "1px",
          background: `radial-gradient(220px circle at var(--mx, 50%) var(--my, 0%), rgba(${style.rgb},0.95), rgba(${style.rgb},0.15) 55%, transparent 75%)`,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
        }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, rgba(${style.rgb},0.7), transparent)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
