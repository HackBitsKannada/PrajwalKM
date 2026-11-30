import { intro } from "./intro";
import type { SectionId } from "./profile";

export interface HeroAction {
  id: string;
  label: string;
  /** Section id the button scrolls to (rendered as an #anchor link) */
  target: SectionId;
  variant: "primary" | "ghost" | "hacker";
}

export const hero = {
  eyebrow: "DIGITAL IDENTITY SYSTEM",
  title: intro.title,
  roles: intro.subtitle,
  tagline: intro.tagline,
  actions: [
    { id: "projects", label: "Explore My Projects", target: "projects", variant: "primary" },
    { id: "about", label: "About Me", target: "about", variant: "ghost" },
    { id: "contact", label: "Contact Me", target: "contact", variant: "hacker" },
  ] as HeroAction[],
};
