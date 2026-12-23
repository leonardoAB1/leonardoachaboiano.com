import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { featuredProjectId } from "@/data/contact-links";
import { mainProjects } from "@/data/projects";
import { Link } from "@/i18n/navigation";

export function ContactFeatured(): ReactElement | null {
  const t = useTranslations("Contact.featured");
  const project = mainProjects.find(({ id }) => id === featuredProjectId);
  if (!project?.cover) return null;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="sweep-rule group relative mt-3 block w-full border border-brand/45 text-left outline-offset-2 transition-colors hover:border-brand hover:bg-brand/5 focus-visible:outline-2 focus-visible:outline-brand active:bg-brand/10"
    >
      <span className="relative block aspect-[2/1] overflow-hidden">
        <Image
          src={project.cover.src}
          alt=""
          fill
          priority
          sizes="(max-width: 28rem) 160vw, 45rem"
          // Zoomed in, so the robot reads at this small size.
          className="origin-[56%_78%] scale-[1.6] object-cover transition-transform duration-500 group-hover:scale-[1.63] motion-reduce:transition-none"
        />
      </span>
      <span className="flex items-center gap-3 px-3 py-3">
        <span className="min-w-0 flex-1">
          <span className="block text-base font-medium text-ink-1">
            {t(`${featuredProjectId}.title`)}
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-ink-3">
            {t(`${featuredProjectId}.description`)}
          </span>
        </span>
        <ArrowRight
          aria-hidden="true"
          className="size-5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
