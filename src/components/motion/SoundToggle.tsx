import { useEffect, useRef, useState } from "react";
import type { AmbientSound } from "../../lib/ambientAudio";

/**
 * Ambient sound control. OFF by default; only starts after you press it. Pressing again mutes.
 * The audio engine is lazy-loaded on the first press, so it costs nothing until then.
 */
export default function SoundToggle() {
  const soundRef = useRef<AmbientSound | null>(null);
  const mountedRef = useRef(true);
  const [on, setOn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;

    const onVisibility = () => {
      if (document.hidden) soundRef.current?.pause();
      else soundRef.current?.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mountedRef.current = false;
      document.removeEventListener("visibilitychange", onVisibility);
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  const toggle = async () => {
    if (on) {
      soundRef.current?.stop();
      setOn(false);
      return;
    }
    try {
      if (!soundRef.current) {
        const module = await import("../../lib/ambientAudio");
        if (!mountedRef.current) return;
        soundRef.current = new module.AmbientSound();
      }
      await soundRef.current.start();
      if (!mountedRef.current) return;
      setOn(true);
      setError(null);
    } catch {
      if (mountedRef.current) setError("Sound isn't supported in this browser.");
    }
  };

  return (
    <div
      className="fixed left-4 z-40 flex items-center gap-2 sm:left-6"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 4.25rem)" }}
    >
      <button
        type="button"
        onClick={() => void toggle()}
        aria-pressed={on}
        aria-label={on ? "Mute ambient sound" : "Turn on ambient sound"}
        title={on ? "Mute ambient sound" : "Ambient sound (generated tone, off by default)"}
        className={`grid h-11 w-11 touch-manipulation place-items-center rounded-full border bg-deep/80 backdrop-blur-md transition-colors duration-200 ${
          on
            ? "border-neon-green/60 text-neon-green"
            : "border-white/15 text-mist hover:border-neon-purple/60 hover:text-ink"
        }`}
      >
        {on ? (
          <span aria-hidden="true" className="flex h-4 items-end gap-[3px]">
            <span className="pkm-eq-bar" style={{ animationDelay: "0s" }} />
            <span className="pkm-eq-bar" style={{ animationDelay: "0.25s" }} />
            <span className="pkm-eq-bar" style={{ animationDelay: "0.5s" }} />
          </span>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="22" y1="9" x2="16" y2="15" />
            <line x1="16" y1="9" x2="22" y2="15" />
          </svg>
        )}
      </button>

      <span role="status" className="sr-only">
        {on ? "Ambient sound on" : "Ambient sound off"}
      </span>
      {error && (
        <span role="alert" className="rounded-full bg-deep/90 px-3 py-1 text-xs text-rose-300">
          {error}
        </span>
      )}
    </div>
  );
}
