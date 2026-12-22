import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import type { MainProject } from "@/data/projects";
import { Link } from "@/i18n/navigation";

interface ProjectListProps {
  projects: MainProject[];
}

export function ProjectList({ projects }: ProjectListProps): ReactElement {
  const t = useTranslations("Projects");

  return (
    <ul className="border-t border-border">
      {projects.map((project) => (
        <li key={project.id} className="border-b border-border">
          <Link
            href={`/projects/${project.slug}`}
            className="group grid gap-x-10 gap-y-2 py-7 sm:grid-cols-[13rem_1fr_auto]"
          >
            <span className="text-sm leading-6 text-ink-3">
              {t(`${project.id}.context`)}
            </span>
            <span className="flex flex-col gap-2">
              <h3 className="text-xl font-semibold tracking-tight text-ink-1 transition-colors group-hover:text-brand">
                {t(`${project.id}.title`)}
              </h3>
              <span className="max-w-xl text-sm leading-6 text-ink-2">
                {t(`${project.id}.description`)}
              </span>
              <span className="text-xs tracking-wide text-ink-3">
                {project.tags.join(" · ")}
              </span>
            </span>
            <ArrowRight
              aria-hidden="true"
              className="mt-1 hidden size-5 text-brand transition-transform duration-200 group-hover:translate-x-1 sm:block"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
