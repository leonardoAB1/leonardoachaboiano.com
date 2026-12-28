import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { Photo } from "@/components/ui/Photo";
import type { MainProject } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface ProjectListProps {
  projects: MainProject[];
  hasLead?: boolean;
  hasPriority?: boolean;
}

export function ProjectList({
  projects,
  hasLead = false,
  hasPriority = false,
}: ProjectListProps): ReactElement {
  const t = useTranslations("Projects");
  // A project left alone in the last row fills it.
  const isLastAlone = (projects.length - (hasLead ? 1 : 0)) % 2 === 1;

  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
      {projects.map((project, index) => {
        const isLead = hasLead && index === 0;
        const isWide = isLead || (isLastAlone && index === projects.length - 1);
        return (
          <li key={project.id} className={cn(isWide && "sm:col-span-2")}>
            <Link
              href={`/projects/${project.slug}`}
              className="group flex flex-col gap-4"
            >
              {project.cover ? (
                <span
                  className={cn(
                    "relative isolate block overflow-hidden rounded-lg",
                    project.isCutout ? "bg-surface-tile" : "bg-surface-1",
                    isWide ? "aspect-[3/2]" : "aspect-[4/3]",
                  )}
                >
                  <Photo
                    src={project.cover.src}
                    alt=""
                    fill
                    priority={hasPriority && index === 0}
                    sizes={
                      isWide
                        ? "(max-width: 1024px) calc(100vw - 3rem), 60rem"
                        : "(max-width: 640px) calc(100vw - 3rem), 30rem"
                    }
                    className={cn(
                      "transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none",
                      project.isCutout
                        ? "object-contain mix-blend-multiply"
                        : "object-cover object-[50%_20%]",
                    )}
                  />
                  {project.hoverImage ? (
                    // Hidden without a mouse, so phones never download it.
                    <Photo
                      src={project.hoverImage}
                      alt=""
                      fill
                      sizes={
                        isWide
                          ? "(max-width: 1024px) calc(100vw - 3rem), 60rem"
                          : "(max-width: 640px) calc(100vw - 3rem), 30rem"
                      }
                      className="hidden object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:block"
                    />
                  ) : null}
                </span>
              ) : null}
              <span className="flex flex-col gap-2">
                <span className="text-sm text-ink-3">
                  {t(`${project.id}.context`)}
                </span>
                <h3
                  className={cn(
                    "font-semibold tracking-tight text-ink-1 transition-colors group-hover:text-brand",
                    isWide ? "text-2xl sm:text-3xl" : "text-xl",
                  )}
                >
                  {t(`${project.id}.title`)}
                </h3>
                <span className="max-w-xl leading-7 text-ink-2">
                  {t(`${project.id}.description`)}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
