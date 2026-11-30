import { intro } from "../../config/intro";

interface ReplayIntroButtonProps {
  onReplay: () => void;
}

/** Icon-only on small screens so it never covers content; the label shows from 640px up. */
export default function ReplayIntroButton({ onReplay }: ReplayIntroButtonProps) {
  return (
    <button
      type="button"
      onClick={onReplay}
      aria-label={intro.labels.replay}
      title={intro.labels.replay}
      className="fixed left-4 z-40 inline-flex min-h-[44px] min-w-[44px] touch-manipulation items-center justify-center gap-2 rounded-full border border-white/15 bg-deep/80 px-3 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-mist backdrop-blur-md transition-colors duration-200 hover:border-neon-purple/60 hover:text-ink sm:left-6 sm:px-4"
      style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)" }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
      </svg>
      <span className="hidden sm:inline">{intro.labels.replay}</span>
    </button>
  );
}
