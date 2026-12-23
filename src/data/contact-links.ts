import { socialLinks } from "@/lib/constants";

export type ContactLinkId = "linkedin" | "projects" | "cv" | "github" | "email";

export interface ContactLink {
  id: ContactLinkId;
  href: string;
  // Page of this site: gets the language prefix and opens in the same tab.
  isInternal?: boolean;
  // Replaces the icon at the start of the row.
  thumbnail?: string;
}

// Shown large above the rows. Its texts live in messages under
// Contact.featured.<id>.
export const featuredProjectId = "talos";

// Shown in this order. Title and optional description live in messages under
// Contact.links.<id>.
export const contactLinks: ContactLink[] = [
  { id: "linkedin", href: socialLinks.linkedin },
  {
    id: "projects",
    href: "/projects",
    isInternal: true,
    thumbnail: "/images/projects/sorting-cell/cover.webp",
  },
  {
    id: "cv",
    href: "/cv",
    isInternal: true,
    thumbnail: "/images/projects/chip-test-board/cover.webp",
  },
  { id: "github", href: socialLinks.github },
  { id: "email", href: socialLinks.email },
];

export const socialProfiles = [
  { id: "instagram", name: "Instagram", href: socialLinks.instagram },
  { id: "facebook", name: "Facebook", href: socialLinks.facebook },
] as const;
