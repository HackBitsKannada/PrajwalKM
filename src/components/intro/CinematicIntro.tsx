import { useCallback, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { intro } from "../../config/intro";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { markIntroSeen } from "../../lib/introStorage";
import IntroParticles from "./IntroParticles";

interface CinematicIntroProps {
  /** Called once the intro has fully exited (Enter or Skip). */
  onFinish: () => void;
}

interface BootSlot {
  line: HTMLParagraphElement | null;
  text: HTMLSpanElement | null;
  cursor: HTMLSpanElement | null;
}

function getSlot(slots: BootSlot[], index: number): BootSlot {
  if (!slots[index]) slots[index] = { line: null, text: null, cursor: null };
  return slots[index];
}

const TITLE_CLASS = "font-display text-display-xl whitespace-nowrap";

export default function CinematicIntro({ onFinish }: CinematicIntroProps) {
  const reduced = useReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const halfTopRef = useRef<HTMLDivElement>(null);
  const halfBottomRef = useRef<HTMLDivElement>(null);
  const lightsRef = useRef<HTMLDivElement>(null);
  const glowPurpleRef = useRef<HTMLDivElement>(null);
  const glowBlueRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bootSceneRef = useRef<HTMLDivElement>(null);
  const bootBarRef = useRef<HTMLDivElement>(null);
  const bootSlots = useRef<BootSlot[]>([]);
  const identityRef = useRef<HTMLDivElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);
  const titleGlowRef = useRef<HTMLSpanElement>(null);
  const ghostPurpleRef = useRef<HTMLSpanElement>(null);
  const ghostBlueRef = useRef<HTMLSpanElement>(null);
  const titleBaseRef = useRef<HTMLHeadingElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const enterRef = useRef<HTMLButtonElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);

  const masterRef = useRef<gsap.core.Timeline | null>(null);
  const idleRef = useRef<gsap.core.Timeline | null>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);
  const exitingRef = useRef(false);

  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  // Lock page scroll while the intro is on screen.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Make sure a running exit animation never outlives the component.
  useEffect(
    () => () => {
      exitTlRef.current?.kill();
    },
    [],
  );

  const finish = useCallback(() => {
    markIntroSeen();
    onFinishRef.current();
  }, []);

  const exit = useCallback(
    (fast: boolean) => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      masterRef.current?.kill();
      idleRef.current?.kill();

      const root = rootRef.current;
      if (!root) {
        finish();
        return;
      }

      const tl = gsap.timeline({ onComplete: finish });
      exitTlRef.current = tl;

      if (reduced) {
        tl.to(root, { opacity: 0, duration: 0.3, ease: "power1.out" });
        return;
      }

      tl.to([skipRef.current, enterRef.current], { autoAlpha: 0, duration: 0.25, ease: "power1.out" }, 0)
        // Camera pushes through the title
        .to(stageRef.current, { scale: 1.6, opacity: 0, duration: 0.9, ease: "power3.in" }, 0.05)
        .to([particlesRef.current, lightsRef.current], { opacity: 0, duration: 0.6, ease: "power1.in" }, 0.25)
        // Neon seam draws across the middle, then the screen splits open
        .fromTo(seamRef.current, { scaleX: 0, autoAlpha: 1 }, { scaleX: 1, duration: 0.4, ease: "power2.out" }, 0.75)
        .to(halfTopRef.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 1.1)
        .to(halfBottomRef.current, { yPercent: 100, duration: 0.9, ease: "expo.inOut" }, 1.1)
        .to(seamRef.current, { autoAlpha: 0, duration: 0.3 }, 1.15)
        .set(root, { pointerEvents: "none" }, 1.1);

      if (fast) tl.timeScale(2.2);
    },
    [finish, reduced],
  );

  // Escape = skip
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") exit(true);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exit]);

  // Main sequence
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const slots = bootSlots.current;
    slots.forEach((slot) => {
      if (slot.text) slot.text.textContent = "";
    });

    const ctx = gsap.context(() => {
      gsap.set(ghostPurpleRef.current, { x: -2 });
      gsap.set(ghostBlueRef.current, { x: 2 });

      // Reduced motion: show the final composition with one gentle fade.
      if (reduced) {
        gsap.set(particlesRef.current, { opacity: 1 });
        gsap.set(glowPurpleRef.current, { opacity: 0.45 });
        gsap.set(glowBlueRef.current, { opacity: 0.3 });
        gsap.set([identityRef.current, skipRef.current, enterRef.current], { autoAlpha: 1 });
        gsap.set([titleWrapRef.current, titleGlowRef.current], { opacity: 1 });
        gsap.set([ghostPurpleRef.current, ghostBlueRef.current], { opacity: 0.5 });
        gsap.set("[data-sub]", { opacity: 1 });
        gsap.set("[data-tag]", { opacity: 1 });
        gsap.fromTo(stageRef.current, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: "power1.out" });
        enterRef.current?.focus({ preventScroll: true });
        return;
      }

      // Subtle RGB-split glitch (transforms only, very cheap)
      const buildGlitch = (target: gsap.core.Timeline) => {
        target
          .to(ghostPurpleRef.current, { x: -8, y: 1, opacity: 0.9, duration: 0.05 }, 0)
          .to(ghostBlueRef.current, { x: 8, y: -1, opacity: 0.9, duration: 0.05 }, 0)
          .to(titleBaseRef.current, { skewX: 6, duration: 0.05 }, 0)
          .to(ghostPurpleRef.current, { x: 5, y: -1, duration: 0.05 }, 0.07)
          .to(ghostBlueRef.current, { x: -5, y: 1, duration: 0.05 }, 0.07)
          .to(titleBaseRef.current, { skewX: -4, duration: 0.05 }, 0.07)
          .to(ghostPurpleRef.current, { x: -2, y: 0, opacity: 0.5, duration: 0.08 }, 0.14)
          .to(ghostBlueRef.current, { x: 2, y: 0, opacity: 0.5, duration: 0.08 }, 0.14)
          .to(titleBaseRef.current, { skewX: 0, duration: 0.08 }, 0.14);
      };

      const idle = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 3.6 });
      buildGlitch(idle);
      idleRef.current = idle;

      const CHAR = 0.022;
      const GAP = 0.2;
      const bootStart = 1.5;

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      masterRef.current = tl;

      // Scene 1: darkness, particles and lighting
      tl.to(particlesRef.current, { opacity: 1, duration: 2.4, ease: "power1.inOut" }, 0)
        .to(glowPurpleRef.current, { opacity: 0.55, duration: 2.6, ease: "power1.inOut" }, 0)
        .to(glowBlueRef.current, { opacity: 0.4, duration: 2.6, ease: "power1.inOut" }, 0.4)
        .fromTo(beamRef.current, { xPercent: -120 }, { xPercent: 120, duration: 2.6, ease: "power1.inOut" }, 0.2)
        .to(beamRef.current, { opacity: 0.5, duration: 1, ease: "power1.out" }, 0.2)
        .to(beamRef.current, { opacity: 0, duration: 1, ease: "power1.in" }, 1.7)
        .to(skipRef.current, { autoAlpha: 1, duration: 0.6 }, 0.8);

      // Scene 2: system initialization (typed terminal)
      let cursor = bootStart;
      tl.to(bootSceneRef.current, { autoAlpha: 1, duration: 0.5 }, cursor);
      cursor += 0.5;
      const barStart = cursor;

      intro.bootLines.forEach((text, i) => {
        const slot = slots[i];
        if (!slot) return;
        const duration = Math.max(0.3, text.length * CHAR);
        const typed = { n: 0 };
        if (slot.line) tl.set(slot.line, { visibility: "visible" }, cursor);
        if (slot.cursor) tl.set(slot.cursor, { visibility: "visible" }, cursor);
        tl.to(
          typed,
          {
            n: text.length,
            duration,
            ease: "none",
            onUpdate: () => {
              if (slot.text) slot.text.textContent = text.slice(0, Math.round(typed.n));
            },
          },
          cursor,
        );
        cursor += duration;
        if (slot.cursor && i < intro.bootLines.length - 1) {
          tl.set(slot.cursor, { visibility: "hidden" }, cursor);
        }
        cursor += GAP;
      });

      tl.fromTo(
        bootBarRef.current,
        { scaleX: 0 },
        { scaleX: 1, duration: Math.max(0.5, cursor - barStart - GAP), ease: "none" },
        barStart,
      );

      const holdEnd = cursor + 0.4;
      tl.to(bootSceneRef.current, { opacity: 0, scale: 0.96, duration: 0.5, ease: "power2.in" }, holdEnd).set(
        bootSceneRef.current,
        { visibility: "hidden" },
        holdEnd + 0.5,
      );

      // Scene 3: identity reveal (camera zoom, neon glow, glitch)
      const reveal = holdEnd + 0.7;
      tl.set(identityRef.current, { visibility: "visible" }, reveal)
        .fromTo(identityRef.current, { scale: 1.12 }, { scale: 1, duration: 4.5, ease: "power2.out" }, reveal)
        .fromTo(
          titleWrapRef.current,
          { scale: 1.35, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.6, ease: "power3.out" },
          reveal,
        )
        .to(titleGlowRef.current, { opacity: 0.8, duration: 1.4, ease: "power1.inOut" }, reveal + 0.2);

      const revealBurst = gsap.timeline();
      buildGlitch(revealBurst);
      tl.add(revealBurst, reveal + 0.7);

      // Scene 4: personal introduction
      const intro4 = reveal + 1.3;
      tl.fromTo(
        "[data-sub]",
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.16 },
        intro4,
      ).fromTo("[data-tag]", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9 }, intro4 + 0.7);

      // Scene 5: enter experience
      tl.fromTo(
        enterRef.current,
        { autoAlpha: 0, y: 14, scale: 0.92 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: "back.out(1.6)" },
        intro4 + 1.5,
      ).add(() => {
        enterRef.current?.focus({ preventScroll: true });
        idle.play();
      });
    }, root);

    return () => {
      masterRef.current = null;
      idleRef.current = null;
      ctx.revert();
    };
  }, [reduced]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Cinematic introduction"
      className="fixed inset-0 z-[100] select-none overflow-hidden overscroll-none"
    >
      {/* Black halves (they split open on exit to reveal the homepage) */}
      <div ref={halfTopRef} className="absolute inset-x-0 top-0 h-1/2 bg-void" />
      <div ref={halfBottomRef} className="absolute inset-x-0 bottom-0 h-1/2 bg-void" />

      {/* Cinematic lighting */}
      <div ref={lightsRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          ref={glowPurpleRef}
          className="absolute -left-1/4 -top-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-0"
          style={{ background: "radial-gradient(closest-side, rgba(168,85,247,0.35), transparent)" }}
        />
        <div
          ref={glowBlueRef}
          className="absolute -bottom-1/4 -right-1/4 h-[70vmax] w-[70vmax] rounded-full opacity-0"
          style={{ background: "radial-gradient(closest-side, rgba(0,183,255,0.3), transparent)" }}
        />
        <div
          ref={beamRef}
          className="absolute left-0 top-1/2 h-[2px] w-2/3 bg-gradient-to-r from-transparent via-neon-blue to-transparent opacity-0 blur-[1px]"
        />
      </div>

      {/* Atmospheric particles */}
      <div ref={particlesRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0">
        <IntroParticles animate={!reduced} />
      </div>

      <div ref={stageRef} className="relative z-10 h-full w-full">
        {/* Scene 2: system initialization */}
        <div
          ref={bootSceneRef}
          className="invisible absolute inset-0 flex items-center justify-center px-6 opacity-0"
        >
          <div className="w-full max-w-md sm:max-w-xl">
            <div className="space-y-3 font-mono text-[0.72rem] leading-relaxed tracking-[0.12em] sm:text-sm md:text-base">
              {intro.bootLines.map((line, i) => {
                const isLast = i === intro.bootLines.length - 1;
                return (
                  <p
                    key={line}
                    ref={(el) => {
                      getSlot(bootSlots.current, i).line = el;
                    }}
                    className={`invisible flex min-h-[1.5em] items-center gap-3 ${
                      isLast ? "text-neon-green text-glow-green" : "text-ink/90"
                    }`}
                  >
                    <span aria-hidden="true" className="text-neon-purple">
                      &gt;
                    </span>
                    <span>
                      <span
                        ref={(el) => {
                          getSlot(bootSlots.current, i).text = el;
                        }}
                      />
                      <span
                        ref={(el) => {
                          getSlot(bootSlots.current, i).cursor = el;
                        }}
                        aria-hidden="true"
                        className="invisible ml-1 inline-block animate-blink text-neon-blue"
                      >
                        █
                      </span>
                    </span>
                  </p>
                );
              })}
            </div>
            <div className="mt-6 h-px w-full bg-white/10">
              <div
                ref={bootBarRef}
                className="h-full origin-left scale-x-0 bg-gradient-to-r from-neon-purple via-neon-blue to-neon-green"
              />
            </div>
          </div>
        </div>

        {/* Scenes 3 to 5: identity, introduction, enter */}
        <div
          ref={identityRef}
          className="invisible absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        >
          <div ref={titleWrapRef} className="relative opacity-0">
            <span ref={titleGlowRef} aria-hidden="true" className="absolute inset-0 opacity-0">
              <span className={`block animate-glow-pulse text-neon-purple blur-2xl ${TITLE_CLASS}`}>
                {intro.title}
              </span>
            </span>
            <span
              ref={ghostBlueRef}
              aria-hidden="true"
              className={`absolute inset-0 text-neon-blue opacity-0 mix-blend-screen ${TITLE_CLASS}`}
            >
              {intro.title}
            </span>
            <span
              ref={ghostPurpleRef}
              aria-hidden="true"
              className={`absolute inset-0 text-neon-purple opacity-0 mix-blend-screen ${TITLE_CLASS}`}
            >
              {intro.title}
            </span>
            <h1 ref={titleBaseRef} className={`relative text-ink text-glow-blue ${TITLE_CLASS}`}>
              {intro.title}
            </h1>
          </div>

          <div className="mt-6 flex flex-col items-center gap-1 font-mono text-[0.7rem] tracking-[0.25em] text-ink/90 sm:flex-row sm:gap-3 sm:text-sm md:text-base">
            {intro.subtitle.map((part, i) => (
              <span key={part} data-sub className="flex items-center gap-3 opacity-0">
                {i > 0 && (
                  <span aria-hidden="true" className="hidden text-neon-purple sm:inline">
                    |
                  </span>
                )}
                <span>{part}</span>
              </span>
            ))}
          </div>

          <p
            data-tag
            className="mt-5 font-display text-xs tracking-[0.3em] text-mist opacity-0 sm:text-sm"
          >
            {intro.tagline}
          </p>

          <button
            ref={enterRef}
            type="button"
            onClick={() => exit(false)}
            className="group invisible relative mt-10 inline-flex min-h-[52px] touch-manipulation items-center gap-3 rounded-full border border-neon-blue/60 bg-void/40 px-8 py-4 font-mono text-xs uppercase tracking-[0.3em] text-ink backdrop-blur-sm transition-[box-shadow,border-color,background-color] duration-300 hover:border-neon-blue hover:bg-neon-blue/10 hover:shadow-glow-blue active:brightness-125 sm:text-sm"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1.5 animate-glow-pulse rounded-full border border-neon-purple/40"
            />
            <span>{intro.labels.enter}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Neon seam shown during the exit transition */}
      <div
        ref={seamRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 right-0 top-1/2 z-[15] -mt-px h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-neon-blue to-transparent shadow-glow-blue"
      />

      {/* Skip */}
      <button
        ref={skipRef}
        type="button"
        onClick={() => exit(true)}
        className="invisible absolute right-4 z-20 inline-flex min-h-[44px] touch-manipulation items-center gap-2 rounded-full border border-white/15 bg-void/50 px-4 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-mist backdrop-blur-sm transition-colors duration-200 hover:border-neon-purple/60 hover:text-ink sm:right-6 sm:text-xs"
        style={{ top: "calc(env(safe-area-inset-top, 0px) + 1rem)" }}
      >
        {intro.labels.skip}
        <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}
