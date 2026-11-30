// Edit this list so it only contains what you genuinely use or are learning.
// There are intentionally NO proficiency levels or percentages. "focus" says what you are
// doing in that area right now (building / using / learning / exploring).

import type { IconName } from "./icons";

export type Accent = "purple" | "blue" | "green";
export type SkillFocus = "building" | "using" | "learning" | "exploring";

export const skillFocusLabels: Record<SkillFocus, string> = {
  building: "Building",
  using: "Using",
  learning: "Learning",
  exploring: "Exploring",
};

export interface SkillGroup {
  id: string;
  title: string;
  description: string;
  accent: Accent;
  icon: IconName;
  focus: SkillFocus;
  items: readonly string[];
}

export const skillGroups: readonly SkillGroup[] = [
  {
    id: "programming",
    title: "Programming",
    description: "The languages behind my web and Android projects.",
    accent: "blue",
    icon: "code",
    focus: "building",
    items: ["JavaScript", "TypeScript", "Kotlin"],
  },
  {
    id: "web",
    title: "Web Development",
    description: "Responsive websites and interactive 3D experiences.",
    accent: "purple",
    icon: "globe",
    focus: "building",
    items: [
      "HTML",
      "CSS",
      "React",
      "Vite",
      "Tailwind CSS",
      "Three.js",
      "React Three Fiber",
      "GSAP",
      "Next.js",
      "Supabase",
    ],
  },
  {
    id: "android",
    title: "Android Development",
    description: "Android apps and mobile customization.",
    accent: "green",
    icon: "smartphone",
    focus: "building",
    items: ["Jetpack Compose", "Material 3", "Media3 ExoPlayer", "Android customization"],
  },
  {
    id: "ai",
    title: "Artificial Intelligence",
    description: "Free AI tools and building a personal AI assistant.",
    accent: "purple",
    icon: "cpu",
    focus: "exploring",
    items: ["Free AI tools", "AI assistant development", "AI study assistants"],
  },
  {
    id: "linux",
    title: "Linux & Termux",
    description: "Working in the terminal, on desktop and on Android.",
    accent: "blue",
    icon: "terminal",
    focus: "using",
    items: ["Linux", "Termux", "Kali Linux", "Kali NetHunter"],
  },
  {
    id: "ethical-hacking",
    title: "Ethical Hacking",
    description: "Learning ethical hacking concepts and tools, legally and responsibly.",
    accent: "green",
    icon: "crosshair",
    focus: "learning",
    items: ["Ethical hacking concepts", "Kali Linux tools", "Kali NetHunter"],
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity",
    description: "Security basics and safe practices for the apps I build.",
    accent: "purple",
    icon: "shield",
    focus: "learning",
    items: ["Cybersecurity fundamentals", "Row Level Security (Supabase)", "Safe API-key handling"],
  },
];

export const allSkills: readonly string[] = skillGroups.flatMap((group) => group.items);
