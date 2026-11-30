// Only real projects, with honest status labels.
// To show buttons, set demoUrl / repoUrl to real URLs. To show a screenshot, put an image in
// public/images/projects/ and set image to e.g. "/images/projects/sanna.png".

import type { IconName } from "./icons";
import type { SectionId } from "./profile";
import type { Accent } from "./skills";

export type ProjectStatus = "in-development" | "live";
export type ProjectCollection = "ai" | "hackbits" | "other";
export type ProjectFilter = "all" | ProjectCollection;

export const projectStatusLabels: Record<ProjectStatus, string> = {
  "in-development": "In Development",
  live: "Live",
};

export const projectFilters: readonly ProjectFilter[] = ["all", "ai", "hackbits", "other"];

export const projectFilterLabels: Record<ProjectFilter, string> = {
  all: "All",
  ai: "AI",
  hackbits: "HackBitsKannada",
  other: "Other",
};

export interface Project {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  collection: ProjectCollection;
  status: ProjectStatus;
  accent: Accent;
  icon: IconName;
  featured: boolean;
  stack: readonly string[];
  image: string | null;
  demoUrl: string | null;
  repoUrl: string | null;
  /** Internal link to a section on this page (e.g. the SANNA AI showcase) */
  sectionLink: SectionId | null;
}

export const projects: readonly Project[] = [
  {
    id: "sanna-ai",
    title: "SANNA AI",
    tagline: "My personal Android AI assistant",
    description:
      "A personal AI assistant for Android with four AI personalities (SANNA, JAVRAS, VIRUS and GARUDA), voice interaction and support for Kannada, English, Hindi and Kanglish.",
    category: "Android AI Assistant",
    collection: "ai",
    status: "in-development",
    accent: "purple",
    icon: "cpu",
    featured: true,
    stack: ["Android"],
    image: null,
    demoUrl: null,
    repoUrl: null,
    sectionLink: "sanna",
  },
  {
    id: "diplomahub-ai",
    title: "DiplomaHub AI",
    tagline: "One App. Every Branch. Every Semester.",
    description:
      "An Android-first learning app being built for diploma and polytechnic students in Karnataka, organised by branch, semester and subject, with an AI study assistant and an admin panel.",
    category: "Android App",
    collection: "hackbits",
    status: "in-development",
    accent: "blue",
    icon: "graduation",
    featured: true,
    stack: ["Kotlin", "Jetpack Compose", "Supabase"],
    image: null,
    demoUrl: null,
    repoUrl: null,
    sectionLink: null,
  },
  {
    id: "hackbits-ott",
    title: "HACKBITS OTT",
    tagline: "Your Entertainment. Your Platform.",
    description:
      "An OTT streaming platform for movies and web series, planned as an Android app, a responsive website and an admin dashboard on a Supabase backend, using only authorised content.",
    category: "Streaming Platform",
    collection: "hackbits",
    status: "in-development",
    accent: "green",
    icon: "play",
    featured: false,
    stack: ["Kotlin", "Jetpack Compose", "Next.js", "TypeScript", "Tailwind CSS", "Supabase"],
    image: null,
    demoUrl: null,
    repoUrl: null,
    sectionLink: null,
  },
  {
    id: "hackbitskannada-website",
    title: "HackBitsKannada Website",
    tagline: "Technology, security and creativity in Kannada",
    description:
      "The online home of the HackBitsKannada brand, with sections for videos, apps, books and ethical hacking tools in a dark cyber design.",
    category: "Website",
    collection: "hackbits",
    status: "live",
    accent: "purple",
    icon: "globe",
    featured: false,
    stack: [],
    image: null,
    demoUrl: null,
    repoUrl: null,
    sectionLink: null,
  },
  {
    id: "free-ai-tools-ebook",
    title: "100+ Free AI Tools for Students & Creators",
    tagline: "A practical guide to free AI tools",
    description:
      "A practical eBook on free AI tools, planned as 16 chapters with verified official links and a clear split between free, freemium and trial tools.",
    category: "eBook",
    collection: "hackbits",
    status: "in-development",
    accent: "blue",
    icon: "book",
    featured: false,
    stack: ["PDF", "DOCX"],
    image: null,
    demoUrl: null,
    repoUrl: null,
    sectionLink: null,
  },
  {
    id: "prajwal-km-portfolio",
    title: "PRAJWAL KM Portfolio",
    tagline: "A cinematic, holographic personal portfolio",
    description:
      "This website: a cinematic, cyberpunk-inspired portfolio with a 3D holographic hero, built for fast loading on Android and desktop.",
    category: "Website",
    collection: "other",
    status: "in-development",
    accent: "green",
    icon: "spark",
    featured: false,
    stack: ["React", "Vite", "TypeScript", "Tailwind CSS", "Three.js", "React Three Fiber", "GSAP"],
    image: null,
    demoUrl: null,
    repoUrl: null,
    sectionLink: null,
  },
];
