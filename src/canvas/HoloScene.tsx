import { Component, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import type { HeroAnchor } from "./anchor";
import HoloCore from "./HoloCore";
import Particles from "./Particles";
import { usePointerState } from "./pointer";

interface HoloSceneProps {
  reducedMotion: boolean;
  isMobile: boolean;
  /** weak device or data-saver: start at a lighter quality tier */
  lowPower: boolean;
  /** true while the intro overlay is covering the page */
  paused: boolean;
  anchor: HeroAnchor | null;
  onReady: () => void;
  onFail: () => void;
}

type Tier = 0 | 1 | 2;

const FIELD_COUNTS = { desktop: [350, 600, 900], mobile: [90, 150, 220] } as const;
const ORBIT_COUNTS = { desktop: [90, 160, 260], mobile: [50, 90, 140] } as const;

/* ───────── Render loop driver (manual, so we control fps and pausing) ───────── */

interface DriverProps {
  active: boolean;
  fps: number;
  still: boolean;
  onFirstFrame: () => void;
}

function Driver({ active, fps, still, onFirstFrame }: DriverProps) {
  const advance = useThree((state) => state.advance);
  const size = useThree((state) => state.size);
  const firstFrame = useRef(false);
  const firstFrameCb = useRef(onFirstFrame);

  useEffect(() => {
    firstFrameCb.current = onFirstFrame;
  }, [onFirstFrame]);

  useEffect(() => {
    const render = () => {
      advance(performance.now() / 1000);
      if (!firstFrame.current) {
        firstFrame.current = true;
        firstFrameCb.current();
      }
    };

    // Reduced motion: render one still frame (and again on resize).
    if (still) {
      render();
      return;
    }
    if (!active) return;

    const minGap = 1000 / fps - 2;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < minGap) return;
      last = now;
      render();
    };
    raf = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(raf);
  }, [active, fps, still, advance, size]);

  return null;
}

/* ───────── WebGL context loss ───────── */

function ContextGuard({ onLost }: { onLost: () => void }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const handler = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("webglcontextlost", handler);
    return () => canvas.removeEventListener("webglcontextlost", handler);
  }, [gl, onLost]);

  return null;
}

/* ───────── Error boundary ───────── */

interface BoundaryProps {
  onError: () => void;
  children: ReactNode;
}
interface BoundaryState {
  failed: boolean;
}

class SceneErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn("Holographic scene failed, using static fallback.", error, info.componentStack);
    this.props.onError();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* ───────── Scene ───────── */

export default function HoloScene({
  reducedMotion,
  isMobile,
  lowPower,
  paused,
  anchor,
  onReady,
  onFail,
}: HoloSceneProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState<boolean>(() => !document.hidden);
  const [tier, setTier] = useState<Tier>(lowPower ? 1 : 2);

  const lite = isMobile || lowPower;
  const pointer = usePointerState(!reducedMotion);
  const handleLost = useCallback(() => onFail(), [onFail]);

  // Pause rendering when off-screen or when the tab is hidden.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0 },
    );
    observer.observe(el);

    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const deviceRatio = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const maxDpr = isMobile ? 1.5 : 2;
  const dpr = tier === 2 ? Math.min(deviceRatio, maxDpr) : tier === 1 ? Math.min(deviceRatio, 1.25) : 1;

  const profile = isMobile ? "mobile" : "desktop";
  const fieldCount = FIELD_COUNTS[profile][tier];
  const orbitCount = ORBIT_COUNTS[profile][tier];

  return (
    <div ref={wrapperRef} className="absolute inset-0">
      <SceneErrorBoundary onError={onFail}>
        <Canvas
          frameloop="never"
          flat
          dpr={dpr}
          camera={{ position: [0, 0, 6.5], fov: 45, near: 0.1, far: 50 }}
          gl={{
            antialias: !lite,
            powerPreference: lite ? "low-power" : "high-performance",
            stencil: false,
          }}
          style={{ touchAction: "pan-y" }}
        >
          <Driver
            active={inView && pageVisible && !paused}
            fps={lite ? 30 : 60}
            still={reducedMotion}
            onFirstFrame={onReady}
          />
          <ContextGuard onLost={handleLost} />
          <PerformanceMonitor
            bounds={() => (lite ? [22, 61] : [40, 121])}
            onDecline={() => setTier((current) => (current > 0 ? ((current - 1) as Tier) : current))}
          />

          {/* Cinematic lighting for the crystal */}
          <ambientLight intensity={0.35} />
          <pointLight position={[-3, 2.5, 3]} color="#A855F7" intensity={70} />
          <pointLight position={[3, -2, 2.5]} color="#00B7FF" intensity={60} />

          <Particles
            mode="field"
            count={fieldCount}
            size={0.09}
            opacity={0.8}
            reducedMotion={reducedMotion}
            pointer={pointer}
          />
          <HoloCore
            pointer={pointer}
            reducedMotion={reducedMotion}
            orbitCount={orbitCount}
            anchor={anchor}
            lite={lite}
          />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
