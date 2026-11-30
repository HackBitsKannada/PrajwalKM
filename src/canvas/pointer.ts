import { useEffect, useRef, type MutableRefObject } from "react";

export interface PointerState {
  /** -1 (left) to 1 (right) */
  x: number;
  /** -1 (bottom) to 1 (top) */
  y: number;
}

export function usePointerState(enabled: boolean): MutableRefObject<PointerState> {
  const state = useRef<PointerState>({ x: 0, y: 0 });

  useEffect(() => {
    const reset = () => {
      state.current.x = 0;
      state.current.y = 0;
    };

    if (!enabled) {
      reset();
      return;
    }

    const onMove = (event: PointerEvent) => {
      state.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      state.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    const onRelease = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") reset();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onRelease, { passive: true });
    window.addEventListener("pointercancel", onRelease, { passive: true });
    document.documentElement.addEventListener("mouseleave", reset);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onRelease);
      window.removeEventListener("pointercancel", onRelease);
      document.documentElement.removeEventListener("mouseleave", reset);
    };
  }, [enabled]);

  return state;
}
