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
  projectSettings,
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
  const student = studentProjects.filter(matches);

  return (
    <div className="flex flex-col gap-16">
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

      {projectSettings.map((setting) => {
        const main = mainProjects.filter(
          (project) => project.setting === setting && matches(project),
        );
        const cards = setting === "student" ? student : [];
        if (main.length + cards.length === 0) return null;
        return (
          <section key={setting} className="flex flex-col gap-6">
            <Heading as="h2" size="md">
              {t(`labels.${setting}`)}
            </Heading>
            {main.length > 0 ? (
              <ProjectList
                projects={main}
                hasLead={setting === "hackathon"}
                hasPriority={setting === "professional"}
              />
            ) : null}
            {cards.length > 0 ? (
              <m.ul
                className="mt-6 flex flex-wrap gap-4"
                initial="hidden"
                whileInView="show"
                viewport={viewport}
                variants={staggerContainer}
              >
                {cards.map((project) => (
                  <m.li
                    key={project.id}
                    className="grow basis-72"
                    variants={fadeSlideUpCard}
                  >
                    <StudentProjectCard project={project} />
                  </m.li>
                ))}
              </m.ul>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
