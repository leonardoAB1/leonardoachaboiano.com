import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { contactLinks, socialProfiles } from "@/data/contact-links";
import { Link } from "@/i18n/navigation";

const STAGGER_MS = 45;
const linkClassName =
  "group flex flex-wrap items-baseline gap-x-3 py-2 text-ink-1 transition-[color,translate] duration-300 hover:translate-x-2 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none motion-reduce:hover:translate-x-0";

export function ContactLinks(): ReactElement {
  const t = useTranslations("Contact.links");
  // Longest title first, so the list narrows downwards in every language.
  const links = contactLinks.toSorted(
    (a, b) => t(`${b.id}.title`).length - t(`${a.id}.title`).length,
  );

  return (
    <>
      <ul className="mt-7 flex flex-col">
        {links.map(({ id, href, isInternal }, index) => {
          const content = (
            <>
              <span className="text-[clamp(1.875rem,8.6vw,2.5rem)] font-semibold leading-tight tracking-tight">
                {t(`${id}.title`)}
              </span>
              {t.has(`${id}.description`) ? (
                <span className="text-ink-3">{t(`${id}.description`)}</span>
              ) : null}
            </>
          );
          const isMail = href.startsWith("mailto:");
          return (
            <li
              key={id}
              className="rise-in"
              style={{ animationDelay: `${(index + 1) * STAGGER_MS}ms` }}
            >
              {isInternal ? (
                <Link href={href} className={linkClassName}>
                  {content}
                </Link>
              ) : (
                <a
                  href={href}
                  target={isMail ? undefined : "_blank"}
                  rel={isMail ? undefined : "noopener noreferrer"}
                  className={linkClassName}
                >
                  {content}
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <ul className="mt-4 flex gap-6">
        {socialProfiles.map(({ id, name, href }) => (
          <li key={id}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="block py-3 text-ink-2 underline-offset-4 transition-colors hover:text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand"
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
