import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { ScrollRow } from "@/components/shared/ScrollRow";
import { Photo } from "@/components/ui/Photo";
import { Heading } from "@/components/ui/Typography";
import { type MainProject, otherProjects } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface MoreProjectsProps {
  current: MainProject;
}

export function MoreProjects({ current }: MoreProjectsProps): ReactElement {
  const t = useTranslations("Projects");
  const caption = ({ place, years, isOngoing }: MainProject): string => {
    const when =
      years && isOngoing ? t("labels.since", { year: years }) : years;
    return [place, when].filter(Boolean).join(", ");
  };

  return (
    <section
      aria-labelledby="more-projects"
      className="mt-6 border-t border-border pt-10"
    >
      <ScrollRow
        previousLabel={t("labels.previousProjects")}
        nextLabel={t("labels.nextProjects")}
        header={
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <Heading as="h2" size="md" id="more-projects">
              {t("labels.more")}
            </Heading>
            <Link
              href="/projects"
              className="text-sm font-medium text-brand underline-offset-4 hover:underline"
            >
              {t("labels.back")}
            </Link>
          </div>
        }
      >
        {otherProjects(current).map((project) => (
          <li
            key={project.id}
            className="w-[85%] shrink-0 snap-start sm:w-72 lg:w-80"
          >
            <Link
              href={`/projects/${project.slug}`}
              className="group flex flex-col gap-3 -outline-offset-2"
            >
              {project.cover ? (
                <span
                  className={cn(
                    "relative isolate block aspect-[4/3] overflow-hidden rounded-lg",
                    project.isCutout ? "bg-surface-tile" : "bg-surface-1",
                  )}
                >
                  <Photo
                    src={project.cover.src}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 85vw, 20rem"
                    className={cn(
                      "transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none",
                      project.isCutout
                        ? "object-contain mix-blend-multiply"
                        : "object-cover object-[50%_20%]",
                    )}
                  />
                </span>
              ) : null}
              <span className="flex flex-col gap-1">
                <span className="truncate text-sm text-ink-3">
                  {caption(project)}
                </span>
                <span className="text-lg font-semibold leading-snug tracking-tight text-ink-1 transition-colors group-hover:text-brand">
                  {t(`${project.id}.title`)}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ScrollRow>
    </section>
  );
}
