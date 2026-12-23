import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { type MainProject, nextProject } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface NextProjectProps {
  current: MainProject;
}

export function NextProject({ current }: NextProjectProps): ReactElement {
  const t = useTranslations("Projects");
  const project = nextProject(current);

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group mt-6 flex flex-col gap-6 border-t border-border pt-10 sm:flex-row sm:items-center sm:gap-8"
    >
      {project.cover ? (
        <span
          className={cn(
            "relative isolate block aspect-[3/2] w-full shrink-0 overflow-hidden rounded-lg sm:w-72",
            project.isCutout ? "bg-surface-tile" : "bg-surface-1",
          )}
        >
          <Image
            src={project.cover.src}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, 18rem"
            className={cn(
              "transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none",
              project.isCutout
                ? "object-contain mix-blend-multiply"
                : "object-cover object-[50%_20%]",
            )}
          />
        </span>
      ) : null}
      <span className="flex flex-col gap-2">
        <span className="text-sm text-ink-3">{t("labels.next")}</span>
        <span className="text-2xl font-semibold tracking-tight text-ink-1 transition-colors group-hover:text-brand sm:text-3xl">
          {t(`${project.id}.title`)}
        </span>
        <ArrowRight
          aria-hidden="true"
          className="mt-1 size-5 text-brand transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
        />
      </span>
    </Link>
  );
}
