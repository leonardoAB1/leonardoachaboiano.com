import { socialLinks } from "@/lib/constants";

export type ContactLinkId =
  | "linkedin"
  | "github"
  | "email"
  | "cv"
  | "projects"
  | "instagram"
  | "facebook";

export interface ContactLink {
  id: ContactLinkId;
  href: string;
  // Page of this site: gets the language prefix and opens in the same tab.
  isInternal?: boolean;
}

// Shown in this order. Title and description live in messages under
// Contact.links.<id>.
export const contactLinks: ContactLink[] = [
  { id: "linkedin", href: socialLinks.linkedin },
  { id: "github", href: socialLinks.github },
  { id: "email", href: socialLinks.email },
  { id: "cv", href: "/cv", isInternal: true },
  { id: "projects", href: "/projects", isInternal: true },
  { id: "instagram", href: socialLinks.instagram },
  { id: "facebook", href: socialLinks.facebook },
];
