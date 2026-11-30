export type SectionId =
  | "home"
  | "about"
  | "skills"
  | "projects"
  | "sanna"
  | "hackbits"
  | "journey"
  | "contact";

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface SocialLink {
  id: string;
  label: string;
  handle: string;
  href: string;
}

export interface Highlight {
  label: string;
  value: string;
}

export const navItems: readonly NavItem[] = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "sanna", label: "SANNA" },
  { id: "hackbits", label: "HackBitsKannada" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
];

export const profile = {
  name: "Prajwal KM",
  displayName: "PRAJWAL KM",
  handle: "PrajwalKM",
  tagline: "Developer · EC Diploma Student · Aspiring Ethical Hacker",
  summary:
    "Developer, EC diploma student, technology enthusiast, creative creator, and aspiring ethical hacker.",
  roles: [
    "Developer",
    "EC Diploma Student",
    "Technology Enthusiast",
    "Creative Creator",
    "Aspiring Ethical Hacker",
  ],
  location: "Karnataka, India",
  hometown: "Shravanabelagola, Karnataka",
  education: {
    program: "Diploma in Electronics and Communication Engineering",
    institution: "Government Polytechnic, K. R. Pet",
  },
  goal: "Become a professional ethical hacker",
  email: "hackbitskannada@gmail.com",

  about: {
    title: "About Me",
    paragraphs: [
      "I'm Prajwal KM, a diploma student in Electronics and Communication Engineering at Government Polytechnic, K. R. Pet, with roots in Shravanabelagola, Karnataka.",
      "I enjoy building for the web and Android, exploring Linux and cybersecurity, and trying out new AI tools. My goal is to become a professional ethical hacker.",
      "Through HackBitsKannada I explain technology in Kannada, so more people in the Kannada-speaking community can learn ethical hacking, Android, Linux and AI tools in their own language. I also make lyrics reels on Instagram.",
    ],
    highlights: [
      { label: "Studying", value: "Diploma in Electronics & Communication" },
      { label: "Based in", value: "Karnataka, India" },
      { label: "Brand", value: "HackBitsKannada" },
      { label: "Goal", value: "Professional ethical hacker" },
    ] as Highlight[],
  },

  contact: {
    title: "Get in Touch",
    lead: "Have a question, an idea or a collaboration in mind? Send me an email or find me on social media.",
    emailSubject: "Hello from your portfolio",
  },

  socials: [
    {
      id: "instagram-personal",
      label: "Instagram",
      handle: "@prajju__ll",
      href: "https://www.instagram.com/prajju__ll",
    },
    {
      id: "instagram-lyrics",
      label: "Lyrics Reels",
      handle: "@prajuhits",
      href: "https://www.instagram.com/prajuhits",
    },
  ] as SocialLink[],

  seo: {
    title: "PRAJWAL KM | Personal Portfolio",
    description:
      "PRAJWAL KM: developer, Electronics and Communication diploma student and aspiring ethical hacker from Karnataka, India. Creator of HackBitsKannada.",
    keywords: ["Prajwal KM", "HackBitsKannada", "ethical hacking", "Android", "web developer"],
    // Fill in after deployment (used for canonical / Open Graph URL)
    siteUrl: "",
  },
};
