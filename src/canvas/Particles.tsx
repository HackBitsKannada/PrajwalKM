import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PointerState } from "./pointer";

/** Soft round sprite texture shared by all point clouds. */
export function useGlowTexture(): THREE.CanvasTexture | null {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.25, "rgba(255,255,255,0.6)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(
    () => () => {
      texture?.dispose();
    },
    [texture],
  );

  return texture;
}

export type ParticleMode = "field" | "shell";

interface ParticlesProps {
  /** "field" = deep background environment, "shell" = orbiting around the core */
  mode: ParticleMode;
  count: number;
  size: number;
  opacity?: number;
  reducedMotion: boolean;
  pointer?: MutableRefObject<PointerState>;
}

const PURPLE = new THREE.Color("#A855F7");
const BLUE = new THREE.Color("#00B7FF");
const GREEN = new THREE.Color("#39FF88");

export default function Particles({
  mode,
  count,
  size,
  opacity = 0.85,
  reducedMotion,
  pointer,
}: ParticlesProps) {
  const groupRef = useRef<THREE.Group>(null);
  const drift = useRef(0);
  const tilt = useRef({ x: 0, y: 0 });
  const texture = useGlowTexture();

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const color = new THREE.Color();

    for (let i = 0; i < count; i++) {
      if (mode === "field") {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 2] = -8 + Math.random() * 10;
      } else {
        const u = Math.random() * 2 - 1;
        const phi = Math.random() * Math.PI * 2;
        const ring = Math.sqrt(1 - u * u);
        const radius = 1.7 + Math.random() * 0.9;
        pos[i * 3] = radius * ring * Math.cos(phi);
        pos[i * 3 + 1] = radius * u;
        pos[i * 3 + 2] = radius * ring * Math.sin(phi);
      }

      const pick = Math.random();
      color
        .copy(pick < 0.45 ? PURPLE : pick < 0.9 ? BLUE : GREEN)
        .multiplyScalar(0.55 + Math.random() * 0.45);
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;
    }

    return { positions: pos, colors: col };
  }, [count, mode]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group || reducedMotion) return;
    const d = Math.min(delta, 0.1);

    if (mode === "shell") {
      drift.current += d * 0.06;
      group.rotation.y = drift.current;
      group.rotation.x = 0.25;
      return;
    }

    // Background field: gentle sway plus pointer parallax (depth comes from perspective).
    const px = pointer ? pointer.current.x : 0;
    const py = pointer ? pointer.current.y : 0;
    tilt.current.x = THREE.MathUtils.damp(tilt.current.x, px * 0.12, 2.5, d);
    tilt.current.y = THREE.MathUtils.damp(tilt.current.y, -py * 0.08, 2.5, d);
    group.rotation.y = Math.sin(state.clock.elapsedTime * 0.07) * 0.1 + tilt.current.x;
    group.rotation.x = tilt.current.y;
  });

  return (
    <group ref={groupRef}>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={size}
          sizeAttenuation
          vertexColors
          map={texture}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          opacity={opacity}
        />
      </points>
    </group>
  );
}
