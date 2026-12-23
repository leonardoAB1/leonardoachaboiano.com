import type { ReactElement } from "react";
import { FacebookIcon, InstagramIcon } from "@/components/ui/BrandIcons";
import { socialProfiles } from "@/data/contact-links";

const icons = { instagram: InstagramIcon, facebook: FacebookIcon };

export function ContactSocialRow(): ReactElement {
  return (
    <ul className="mt-4 flex justify-center gap-2">
      {socialProfiles.map(({ id, name, href }) => {
        const Icon = icons[id];
        return (
          <li key={id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={name}
              className="flex size-11 items-center justify-center text-brand outline-offset-2 transition-colors hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <Icon size={24} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
