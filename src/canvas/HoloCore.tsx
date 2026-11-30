import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { HeroAnchor } from "./anchor";
import Particles, { useGlowTexture } from "./Particles";
import type { PointerState } from "./pointer";

const SHELL_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const SHELL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    float fres = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewDir)), 0.0), 2.4);
    float bands = 0.5 + 0.5 * sin(vPos.y * 26.0 - uTime * 1.6);
    float scan = smoothstep(0.7, 1.0, bands) * 0.35;
    float flow = 0.5 + 0.5 * sin(vPos.x * 3.0 + vPos.y * 2.5 + uTime * 0.7);
    vec3 col = mix(uColorA, uColorB, flow);
    float glow = fres * (1.0 + uIntensity) + scan + 0.05;
    gl_FragColor = vec4(col * (0.7 + fres + uIntensity * 0.5), clamp(glow, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

interface HoloCoreProps {
  pointer: MutableRefObject<PointerState>;
  reducedMotion: boolean;
  orbitCount: number;
  /** Where the hero reserves room for the core (CSS px relative to the canvas). null = default placement. */
  anchor: HeroAnchor | null;
  /** Lighter geometry for phones and low-power devices */
  lite: boolean;
}

export default function HoloCore({ pointer, reducedMotion, orbitCount, anchor, lite }: HoloCoreProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const nucleusRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.SpriteMaterial>(null);

  const hovered = useRef(false);
  const hover = useRef(0);
  const pulse = useRef(0);

  const glow = useGlowTexture();
  const viewportWidth = useThree((state) => state.viewport.width);
  const viewportHeight = useThree((state) => state.viewport.height);
  const canvasWidth = useThree((state) => state.size.width);
  const canvasHeight = useThree((state) => state.size.height);

  // Fit the core inside the zone the hero reserved for it (outer ring diameter is about 4.4 world units).
  const layout = useMemo(() => {
    if (!anchor || canvasHeight === 0) {
      return { x: 0, y: viewportHeight * 0.16, scale: Math.min(1, viewportWidth / 4.6) };
    }
    const unit = viewportHeight / canvasHeight; // world units per CSS pixel
    const fit = (Math.min(anchor.w, anchor.h) * unit * 0.96) / 4.4;
    return {
      x: (anchor.cx - canvasWidth / 2) * unit,
      y: (canvasHeight / 2 - anchor.cy) * unit,
      scale: THREE.MathUtils.clamp(fit, 0.3, 1.1),
    };
  }, [anchor, canvasWidth, canvasHeight, viewportWidth, viewportHeight]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color("#A855F7") },
      uColorB: { value: new THREE.Color("#00B7FF") },
    }),
    [],
  );

  // Never leave the pointer cursor behind if we unmount while hovering.
  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    [],
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const root = rootRef.current;
    const body = bodyRef.current;
    if (!root || !body) return;

    const d = Math.min(delta, 0.1);
    const t = state.clock.elapsedTime;

    // Pointer parallax tilt
    root.rotation.y = THREE.MathUtils.damp(root.rotation.y, pointer.current.x * 0.35, 3, d);
    root.rotation.x = THREE.MathUtils.damp(root.rotation.x, -pointer.current.y * 0.22, 3, d);

    // Hover / tap energy
    hover.current = THREE.MathUtils.damp(hover.current, hovered.current ? 1 : 0, 5, d);
    pulse.current = THREE.MathUtils.damp(pulse.current, 0, 3, d);
    const energy = hover.current * 0.8 + pulse.current * 1.2;

    body.scale.setScalar(1 + hover.current * 0.06 + pulse.current * 0.14);

    uniforms.uTime.value = t;
    uniforms.uIntensity.value = energy;

    if (shellRef.current) shellRef.current.rotation.y += d * 0.12;
    if (crystalRef.current) {
      crystalRef.current.rotation.y -= d * (0.35 + energy * 0.6);
      crystalRef.current.rotation.x += d * 0.18;
    }
    if (nucleusRef.current) {
      nucleusRef.current.scale.setScalar(1 + 0.12 * Math.sin(t * 2.4) + pulse.current * 0.5);
    }

    const spin = 1 + energy * 1.5;
    if (ringARef.current) ringARef.current.rotation.x += d * 0.25 * spin;
    if (ringBRef.current) ringBRef.current.rotation.y -= d * 0.2 * spin;
    if (ringCRef.current) ringCRef.current.rotation.z += d * 0.15 * spin;

    if (haloRef.current) {
      haloRef.current.opacity = 0.28 + energy * 0.22 + 0.04 * Math.sin(t * 1.5);
    }
  });

  const handleOver = () => {
    hovered.current = true;
    document.body.style.cursor = "pointer";
  };
  const handleOut = () => {
    hovered.current = false;
    document.body.style.cursor = "";
  };
  const handleClick = () => {
    pulse.current = 1;
  };

  const shellSegments = lite ? 28 : 40;
  const ringSegments = lite ? 96 : 160;

  return (
    <group ref={rootRef} position={[layout.x, layout.y, 0]} scale={layout.scale}>
      <group ref={bodyRef}>
        {/* Soft halo (cheap stand-in for bloom) */}
        <sprite scale={[4.6, 4.6, 1]}>
          <spriteMaterial
            ref={haloRef}
            map={glow}
            color="#A855F7"
            transparent
            opacity={0.3}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>

        {/* Energy shell */}
        <mesh ref={shellRef}>
          <sphereGeometry args={[1.15, shellSegments, shellSegments]} />
          <shaderMaterial
            uniforms={uniforms}
            vertexShader={SHELL_VERTEX}
            fragmentShader={SHELL_FRAGMENT}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Lit crystal */}
        <mesh ref={crystalRef}>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshStandardMaterial
            color="#1b1038"
            emissive="#00B7FF"
            emissiveIntensity={0.55}
            metalness={0.7}
            roughness={0.25}
            flatShading
          />
        </mesh>

        {/* Nucleus */}
        <mesh ref={nucleusRef}>
          <sphereGeometry args={[0.26, lite ? 16 : 24, lite ? 16 : 24]} />
          <meshBasicMaterial
            color="#CFF4FF"
            transparent
            opacity={0.9}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Rotating rings */}
        <mesh ref={ringARef} rotation={[1.25, 0.2, 0]}>
          <torusGeometry args={[1.7, 0.011, 8, ringSegments]} />
          <meshBasicMaterial
            color="#A855F7"
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ringBRef} rotation={[0.5, 0.9, 0.3]}>
          <torusGeometry args={[1.95, 0.011, 8, ringSegments]} />
          <meshBasicMaterial
            color="#00B7FF"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ringCRef} rotation={[1.9, -0.4, 0.6]}>
          <torusGeometry args={[2.2, 0.008, 8, ringSegments]} />
          <meshBasicMaterial
            color="#39FF88"
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Orbiting particles */}
        <Particles
          mode="shell"
          count={orbitCount}
          size={0.07}
          opacity={0.9}
          reducedMotion={reducedMotion}
        />

        {/* Invisible, slightly larger hit area so touch is forgiving */}
        <mesh onPointerOver={handleOver} onPointerOut={handleOut} onClick={handleClick}>
          <sphereGeometry args={[1.5, 16, 16]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </group>
  );
}
