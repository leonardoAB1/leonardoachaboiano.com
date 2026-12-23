import { ArrowRight, ArrowUpRight, FileText, Wrench } from "lucide-react";
import Image from "next/image";
import type { ComponentType, ReactElement } from "react";
import { GitHubIcon, LinkedInIcon, MailIcon } from "@/components/ui/BrandIcons";
import type { ContactLink, ContactLinkId } from "@/data/contact-links";
import { Link } from "@/i18n/navigation";

const icons: Record<ContactLinkId, ComponentType<{ size?: number }>> = {
  linkedin: LinkedInIcon,
  github: GitHubIcon,
  email: MailIcon,
  cv: FileText,
  projects: Wrench,
};

const cardClasses =
  "sweep-rule group relative flex min-h-14 items-center gap-3 border border-brand/45 px-3 py-2 outline-offset-2 transition-colors hover:border-brand hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand active:bg-brand/10";

interface ContactLinkCardProps {
  link: ContactLink;
  title: string;
  description?: string;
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
      {link.thumbnail ? (
        <span className="relative -my-2 -ml-3 min-h-14 w-14 shrink-0 self-stretch">
          <Image
            src={link.thumbnail}
            alt=""
            fill
            sizes="3.5rem"
            className="object-cover"
          />
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="-ml-3 flex w-14 shrink-0 items-center justify-center text-brand"
        >
          <Icon size={28} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-base font-medium text-ink-1">{title}</span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-snug text-ink-3">
            {description}
          </span>
        ) : null}
      </span>
      <Arrow
        aria-hidden="true"
        className="size-5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-0.5"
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
