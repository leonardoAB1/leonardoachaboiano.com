import { socialLinks } from "@/lib/constants";

export type ContactLinkId = "linkedin" | "projects" | "cv" | "github" | "email";

export interface ContactLink {
  id: ContactLinkId;
  href: string;
  // Page of this site: gets the language prefix and opens in the same tab.
  isInternal?: boolean;
}

// Shown from the longest title to the shortest; this order decides ties. Title
// and optional description live in messages under Contact.links.<id>.
export const contactLinks: ContactLink[] = [
  { id: "linkedin", href: socialLinks.linkedin },
  {
    id: "projects",
    href: "/projects",
    isInternal: true,
  },
  {
    id: "cv",
    href: "/cv",
    isInternal: true,
  },
  { id: "github", href: socialLinks.github },
  { id: "email", href: socialLinks.email },
];

export const socialProfiles = [
  { id: "instagram", name: "Instagram", href: socialLinks.instagram },
  { id: "facebook", name: "Facebook", href: socialLinks.facebook },
] as const;
