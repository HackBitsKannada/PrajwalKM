// A learning-and-building timeline in sequence. No dates or achievements are claimed.
// Add real dates or milestones here whenever you want them.

import type { IconName } from "./icons";

export interface JourneyItem {
  id: string;
  icon: IconName;
  title: string;
  description: string;
}

export const journey: readonly JourneyItem[] = [
  {
    id: "programming",
    icon: "code",
    title: "Learning to program",
    description: "Learning programming and turning it into real web and Android projects.",
  },
  {
    id: "linux-termux",
    icon: "terminal",
    title: "Linux & Termux",
    description: "Exploring Linux through Termux, Kali Linux and Kali NetHunter.",
  },
  {
    id: "android",
    icon: "smartphone",
    title: "Android development",
    description: "Building Android apps such as DiplomaHub AI and HACKBITS OTT.",
  },
  {
    id: "ai-assistant",
    icon: "cpu",
    title: "AI assistant development",
    description: "Building SANNA AI, a personal Android AI assistant, and exploring free AI tools.",
  },
  {
    id: "portfolio",
    icon: "globe",
    title: "Portfolio development",
    description: "Designing and building this cinematic portfolio with React, Three.js and GSAP.",
  },
  {
    id: "ethical-hacking",
    icon: "crosshair",
    title: "Ethical hacking education",
    description: "Learning ethical hacking and teaching it in Kannada through HackBitsKannada.",
  },
  {
    id: "next",
    icon: "spark",
    title: "What's next",
    description: "Working towards becoming a professional ethical hacker.",
  },
];
