import { siteConfig, socialLinks } from "@/lib/constants";
import { buildVcard } from "@/lib/vcard";

export const dynamic = "force-static";

// Inline, not attachment: iPhones then open the "add contact" sheet directly.
export function GET(): Response {
  const card = buildVcard({
    ...siteConfig.nameParts,
    title: siteConfig.title,
    email: siteConfig.email,
    phone: siteConfig.phone,
    website: siteConfig.url,
    linkedin: socialLinks.linkedin,
  });
  return new Response(card, {
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": 'inline; filename="leonardo-acha-boiano.vcf"',
    },
  });
}
