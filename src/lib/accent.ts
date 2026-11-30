import type { Accent } from "../config/skills";

export interface AccentStyle {
  text: string;
  border: string;
  bg: string;
  dot: string;
  /** "r,g,b" for inline gradients */
  rgb: string;
}

// Full class names live here so Tailwind can see them.
export const ACCENT: Record<Accent, AccentStyle> = {
  purple: {
    text: "text-neon-purple",
    border: "border-neon-purple/40",
    bg: "bg-neon-purple/10",
    dot: "bg-neon-purple",
    rgb: "168,85,247",
  },
  blue: {
    text: "text-neon-blue",
    border: "border-neon-blue/40",
    bg: "bg-neon-blue/10",
    dot: "bg-neon-blue",
    rgb: "0,183,255",
  },
  green: {
    text: "text-neon-green",
    border: "border-neon-green/40",
    bg: "bg-neon-green/10",
    dot: "bg-neon-green",
    rgb: "57,255,136",
  },
};

export const ACCENT_CYCLE: readonly Accent[] = ["purple", "blue", "green"];
