import type { ReactNode } from "react";

export type BadgeTone = "green" | "blue" | "purple" | "mist";

const TONES: Record<BadgeTone, { wrap: string; dot: string }> = {
  green: { wrap: "border-neon-green/40 bg-neon-green/10 text-neon-green", dot: "bg-neon-green" },
  blue: { wrap: "border-neon-blue/40 bg-neon-blue/10 text-neon-blue", dot: "bg-neon-blue" },
  purple: { wrap: "border-neon-purple/40 bg-neon-purple/10 text-neon-purple", dot: "bg-neon-purple" },
  mist: { wrap: "border-white/15 bg-white/5 text-mist", dot: "bg-mist" },
};

interface StatusBadgeProps {
  tone: BadgeTone;
  children: ReactNode;
}

export default function StatusBadge({ tone, children }: StatusBadgeProps) {
  const style = TONES[tone];
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.16em] ${style.wrap}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {children}
    </span>
  );
}
