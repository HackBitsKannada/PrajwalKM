// SANNA AI: showcase content for your personal Android AI assistant.
// IMPORTANT: every feature status below is "in-development". Only change a status to "working"
// once that feature really works. The page labels each feature honestly.

import type { IconName } from "./icons";
import type { Accent } from "./skills";

export type FeatureStatus = "working" | "in-development" | "planned";

export const featureStatusLabels: Record<FeatureStatus, string> = {
  working: "Working",
  "in-development": "In Development",
  planned: "Planned",
};

export interface Personality {
  id: string;
  name: string;
  accent: Accent;
  /** Add a real description of this personality. Left empty, a neutral line is shown. */
  description: string;
}

export interface Capability {
  id: string;
  icon: IconName;
  title: string;
  description: string;
  status: FeatureStatus;
}

export interface SannaLanguage {
  id: string;
  label: string;
  note: string;
}

export const sanna = {
  name: "SANNA AI",
  eyebrow: "Personal Android AI Assistant",
  tagline:
    "A personal AI assistant for Android, built around four personalities, voice interaction and multiple languages.",
  overallStatus: "in-development" as FeatureStatus,
  statusNote:
    "SANNA AI is under active development. Every feature below is labelled with its real status, and nothing is presented as finished unless it is marked Working.",

  personalities: [
    { id: "sanna", name: "SANNA", accent: "purple", description: "" },
    { id: "javras", name: "JAVRAS", accent: "blue", description: "" },
    { id: "virus", name: "VIRUS", accent: "green", description: "" },
    { id: "garuda", name: "GARUDA", accent: "purple", description: "" },
  ] as Personality[],

  languages: [
    { id: "kannada", label: "Kannada", note: "Native language support" },
    { id: "english", label: "English", note: "Everyday conversation" },
    { id: "hindi", label: "Hindi", note: "Hindi conversation" },
    { id: "kanglish", label: "Kanglish", note: "Kannada and English mixed" },
  ] as SannaLanguage[],

  capabilities: [
    {
      id: "voice",
      icon: "mic",
      title: "Voice interaction",
      description: "Talk to SANNA AI by voice for hands-free use.",
      status: "in-development",
    },
    {
      id: "android",
      icon: "smartphone",
      title: "Android assistant capabilities",
      description: "Works with your Android device, limited to the permissions you choose to grant.",
      status: "in-development",
    },
    {
      id: "memory",
      icon: "database",
      title: "Personal memory",
      description: "Keeps personal context so conversations feel continuous, with memory meant to stay under your control.",
      status: "in-development",
    },
    {
      id: "tools",
      icon: "wrench",
      title: "AI tools",
      description: "A built-in set of AI utilities.",
      status: "in-development",
    },
    {
      id: "privacy",
      icon: "lock",
      title: "Privacy & permission controls",
      description: "Designed so you decide what the assistant can access.",
      status: "in-development",
    },
  ] as Capability[],

  /** Add image paths (e.g. "/images/sanna/home.png") once you have real screenshots. */
  screenshots: [] as string[],
};
