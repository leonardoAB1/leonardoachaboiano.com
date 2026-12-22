import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactElement, ReactNode } from "react";
import { LinkedNames } from "@/components/projects/LinkedNames";
import type { MainProject } from "@/data/projects";
import { cn } from "@/lib/utils";

interface FactProps {
  label: string;
  children: ReactNode;
}

function Fact({ label, children }: FactProps): ReactElement {
  return (
    <div className="flex flex-col gap-1 border-t border-border py-4">
      <dt className="text-sm text-ink-3">{label}</dt>
      <dd className="text-sm leading-6 text-ink-1">{children}</dd>
    </div>
  );
}

interface ProjectFactsProps {
  project: MainProject;
  className?: string;
}

export function ProjectFacts({
  project,
  className,
}: ProjectFactsProps): ReactElement {
  const t = useTranslations("Projects");

  return (
    <dl className={cn("border-b border-border", className)}>
      <Fact label={t("labels.role")}>
        <LinkedNames text={t(`${project.id}.role`)} />
      </Fact>
      <Fact label={t("labels.technologies")}>{project.tags.join(", ")}</Fact>
      {project.links.length > 0 ? (
        <Fact label={t("labels.links")}>
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-1 text-brand underline-offset-4 hover:underline"
            >
              {t(`labels.${link.labelKey}`)}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          ))}
        </Fact>
      ) : null}
    </dl>
  );
}
