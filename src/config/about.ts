import type { IconName } from "./icons";
import { profile } from "./profile";

export interface AboutFact {
  id: string;
  icon: IconName;
  label: string;
  value: string;
  detail?: string;
}

export interface AboutFocus {
  id: string;
  icon: IconName;
  title: string;
  description: string;
}

export const aboutFacts: readonly AboutFact[] = [
  { id: "name", icon: "user", label: "Name", value: profile.name, detail: `Also known as ${profile.handle}` },
  {
    id: "education",
    icon: "graduation",
    label: "Education",
    value: profile.education.program,
    detail: profile.education.institution,
  },
  { id: "native", icon: "map-pin", label: "Native place", value: profile.hometown },
  { id: "based", icon: "globe", label: "Based in", value: profile.location },
  { id: "goal", icon: "crosshair", label: "Goal", value: profile.goal },
];

export const aboutFocus: readonly AboutFocus[] = [
  {
    id: "web-android",
    icon: "code",
    title: "Web & Android Developer",
    description: "Building responsive websites and Android apps.",
  },
  {
    id: "ai",
    icon: "cpu",
    title: "AI Enthusiast",
    description: "Exploring free AI tools and building a personal AI assistant.",
  },
  {
    id: "security",
    icon: "shield",
    title: "Ethical Hacking Learner",
    description: "Learning security the legal way and sharing it in Kannada.",
  },
];
