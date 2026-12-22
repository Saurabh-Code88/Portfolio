export type Profile = {
  name: string;
  role: string;
  location: string;
  headline: string;
  subline: string;
  links: {
    github: string;
    linkedin: string;
    x: string;
    leetcode: string;
    email: string;
  };
};

export const professionalEmail = "saurabh.work@gmail.com";
export const profileResume = {
  href: "/resume.pdf",
  filename: "Saurabh-Pramanik-Resume.pdf",
} as const;
export const gmailComposeUrl = `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to: professionalEmail })}`;
export const emailActionsCopy = {
  title: "Get in touch",
  address: "Email address",
  mail: "Open email app",
  gmail: "Compose in Gmail",
  copy: "Copy email",
  copied: "Email address copied.",
  select: "Select and copy the email address above.",
  close: "Close",
} as const;

export const profile: Profile = {
  name: "Saurabh Pramanik",
  role: "Software Engineer | AI & Backend Systems",
  location: "Noida, India",
  headline: "I build the backend systems AI agents run on.",
  subline:
    "Queues, retrieval, streaming and fault tolerance for LLM products. Node.js, Python, Redis, PostgreSQL.",
  links: {
    github: "https://github.com/Saurabh-Code88",
    linkedin: "https://www.linkedin.com/in/saurabh-pramanik-41a6211b1/",
    x: "https://x.com/notfunnysaurabh",
    leetcode: "https://leetcode.com/u/PRAMANIKSAURABH",
    email: `mailto:${professionalEmail}`,
  },
};

export const profileContactLinks = [
  { label: "Email", href: profile.links.email, download: false },
  { label: "GitHub", href: profile.links.github, download: false },
  { label: "LinkedIn", href: profile.links.linkedin, download: false },
  { label: "X", href: profile.links.x, download: false },
  { label: "LeetCode", href: profile.links.leetcode, download: false },
  { label: "Download resume", href: profileResume.href, download: true },
] as const;

export const contactFinaleCopy = {
  invitation: "Let's build something together.",
  email: "Email me",
} as const;
