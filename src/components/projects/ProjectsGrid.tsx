"use client";

import { m } from "framer-motion";
import { useTranslations } from "next-intl";
import { type ReactElement, useState } from "react";
import { ProjectList } from "@/components/projects/ProjectList";
import { StudentProjectCard } from "@/components/projects/StudentProjectCard";
import { Heading } from "@/components/ui/Typography";
import {
  mainProjects,
  type Project,
  type ProjectGroup,
  projectGroups,
  studentProjects,
} from "@/data/projects";
import {
  fadeSlideUpCard,
  staggerContainer,
  viewport,
} from "@/lib/motion-variants";
import { cn } from "@/lib/utils";

type Filter = ProjectGroup | "all";

const filters: Filter[] = ["all", ...projectGroups];

export function ProjectsGrid(): ReactElement {
  const t = useTranslations("Projects");
  const [active, setActive] = useState<Filter>("all");
  const matches = (project: Project): boolean =>
    active === "all" || project.groups.includes(active);
  const main = mainProjects.filter(matches);
  const student = studentProjects.filter(matches);

  return (
    <div className="flex flex-col gap-12">
      <fieldset className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <legend className="sr-only">{t("labels.filter")}</legend>
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            aria-pressed={active === filter}
            onClick={() => setActive(filter)}
            className={cn(
              "border-b-2 py-1 text-sm transition-colors duration-200",
              active === filter
                ? "border-brand font-medium text-ink-1"
                : "border-transparent text-ink-3 hover:text-ink-1",
            )}
          >
            {t(`groups.${filter}`)}
          </button>
        ))}
      </fieldset>

      <div className="flex flex-col gap-6">
        <Heading as="h2" size="md">
          {t("labels.main")}
        </Heading>
        <ProjectList projects={main} />
      </div>

      {student.length > 0 ? (
        <div className="flex flex-col gap-6">
          <Heading as="h2" size="md">
            {t("labels.more")}
          </Heading>
          <m.ul
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            whileInView="show"
            viewport={viewport}
            variants={staggerContainer}
          >
            {student.map((project) => (
              <m.li key={project.id} variants={fadeSlideUpCard}>
                <StudentProjectCard project={project} />
              </m.li>
            ))}
          </m.ul>
        </div>
      ) : null}
    </div>
  );
}
