import { ArrowRight, ArrowUpRight, FileText, Wrench } from "lucide-react";
import type { ComponentType, ReactElement } from "react";
import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/ui/BrandIcons";
import type { ContactLink, ContactLinkId } from "@/data/contact-links";
import { Link } from "@/i18n/navigation";

const icons: Record<ContactLinkId, ComponentType<{ size?: number }>> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  email: MailIcon,
  cv: FileText,
  projects: Wrench,
  instagram: InstagramIcon,
  facebook: FacebookIcon,
};

const cardClasses =
  "sweep-rule group relative flex min-h-14 items-center gap-3 border border-brand/45 px-3 py-2 outline-offset-2 transition-colors hover:border-brand hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand active:bg-brand/10";

interface ContactLinkCardProps {
  link: ContactLink;
  title: string;
  description: string;
}

export function ContactLinkCard({
  link,
  title,
  description,
}: ContactLinkCardProps): ReactElement {
  const Icon = icons[link.id];
  const Arrow = link.isInternal ? ArrowRight : ArrowUpRight;
  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center text-accent"
      >
        <Icon size={28} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-ink-1">{title}</span>
        <span className="mt-0.5 block text-xs leading-snug text-ink-3">
          {description}
        </span>
      </span>
      <Arrow
        aria-hidden="true"
        className="size-5 shrink-0 text-accent transition-transform duration-200 group-hover:translate-x-0.5"
      />
    </>
  );

  if (link.isInternal) {
    return (
      <Link href={link.href} className={cardClasses}>
        {content}
      </Link>
    );
  }
  const isMail = link.href.startsWith("mailto:");
  return (
    <a
      href={link.href}
      target={isMail ? undefined : "_blank"}
      rel={isMail ? undefined : "noopener noreferrer"}
      className={cardClasses}
    >
      {content}
    </a>
  );
}
