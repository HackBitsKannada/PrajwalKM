// Contact content and form settings.
//
// HOW TO CONNECT A REAL BACKEND (free options):
//  1. Create a form at https://formspree.io (free tier) and copy its endpoint URL, or use your own
//     API / Supabase Edge Function that accepts JSON: { name, email, subject, message }.
//  2. Put it in a file named .env in the project root:  VITE_CONTACT_ENDPOINT=https://your-endpoint
//  3. Restart `npm run dev` (or rebuild). The value is baked in at build time.
// Until then, the form opens the visitor's email app with the message prefilled.

import { brand } from "./brand";
import type { IconName } from "./icons";
import { profile } from "./profile";

export interface ContactChannel {
  id: string;
  icon: IconName;
  label: string;
  value: string;
  href: string;
  external: boolean;
}

export const contactChannels: readonly ContactChannel[] = [
  {
    id: "email",
    icon: "mail",
    label: "Email",
    value: profile.email,
    href: `mailto:${profile.email}`,
    external: false,
  },
  ...brand.links.map(
    (link): ContactChannel => ({
      id: `brand-${link.id}`,
      icon: link.id === "youtube" ? "youtube" : "instagram",
      label: `${brand.name} ${link.label}`,
      value: link.handle,
      href: link.href,
      external: true,
    }),
  ),
  ...profile.socials.map(
    (social): ContactChannel => ({
      id: social.id,
      icon: "instagram",
      label: social.label,
      value: social.handle,
      href: social.href,
      external: true,
    }),
  ),
];

export const collaboration = {
  title: "Collaboration",
  intro: "I'm happy to talk about:",
  items: [
    "Tech and AI-tools content for the Kannada-speaking community",
    "Web and Android project ideas",
    "Learning ethical hacking and cybersecurity together",
  ],
  note: `Email is the quickest way to reach me: ${profile.email}`,
};

export const contactForm = {
  limits: { nameMin: 2, nameMax: 80, subjectMax: 120, messageMin: 10, messageMax: 2000 },
  mailtoSubjectFallback: "Message from your portfolio",
};
