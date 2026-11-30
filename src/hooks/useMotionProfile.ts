import { useEffect, useMemo, useState } from "react";
import { detectLowPower, FINE_POINTER_QUERY } from "../lib/device";
import { useReducedMotion } from "./useReducedMotion";

export interface MotionProfile {
  /** User asked for reduced motion */
  reduced: boolean;
  /** Weak device or data-saver: use lighter effects */
  lowPower: boolean;
  /** Mouse/trackpad is the primary pointer (desktop-class) */
  finePointer: boolean;
}

export function useMotionProfile(): MotionProfile {
  const reduced = useReducedMotion();
  const [lowPower] = useState<boolean>(() => detectLowPower());
  const [finePointer, setFinePointer] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia(FINE_POINTER_QUERY).matches,
  );

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia(FINE_POINTER_QUERY);
    const onChange = (event: MediaQueryListEvent) => setFinePointer(event.matches);
    setFinePointer(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return useMemo(() => ({ reduced, lowPower, finePointer }), [reduced, lowPower, finePointer]);
}
