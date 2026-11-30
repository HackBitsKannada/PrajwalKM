import type { IconName } from "./icons";

export interface BrandLink {
  id: "youtube" | "instagram";
  label: string;
  handle: string;
  href: string;
  cta: string;
}

export interface BrandTopic {
  id: string;
  icon: IconName;
  title: string;
  description: string;
}

export const brand = {
  name: "HackBitsKannada",
  tagline: "Technology · Security · Innovation",
  language: "Kannada",
  mission: "Make technology knowledge accessible in Kannada.",
  description:
    "Technology, ethical hacking, AI tools, Linux, app development and cybersecurity explained for the Kannada-speaking community.",
  email: "hackbitskannada@gmail.com",

  topics: [
    {
      id: "technology",
      icon: "cpu",
      title: "Technology",
      description: "Everyday tech explained simply in Kannada.",
    },
    {
      id: "ai-tools",
      icon: "spark",
      title: "AI Tools",
      description: "Free AI tools for students and creators.",
    },
    {
      id: "android-customization",
      icon: "smartphone",
      title: "Android Customization",
      description: "Customizing Android and getting more from your phone.",
    },
    {
      id: "web-development",
      icon: "globe",
      title: "Web Development",
      description: "Building websites and web apps.",
    },
    {
      id: "ethical-hacking",
      icon: "shield",
      title: "Ethical Hacking Education",
      description: "Learning ethical hacking in a legal and responsible way.",
    },
  ] as BrandTopic[],

  links: [
    {
      id: "youtube",
      label: "YouTube",
      handle: "@hackbitskannada",
      href: "https://youtube.com/@hackbitskannada",
      cta: "Watch on YouTube",
    },
    {
      id: "instagram",
      label: "Instagram",
      handle: "@hackbitskannada",
      href: "https://instagram.com/hackbitskannada",
      cta: "Follow on Instagram",
    },
  ] as BrandLink[],
};
