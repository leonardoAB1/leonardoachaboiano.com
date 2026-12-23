import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Photo } from "@/components/ui/Photo";
import type { Project } from "@/data/projects";
import { cn } from "@/lib/utils";

interface StudentProjectCardProps {
  project: Project;
}

export function StudentProjectCard({
  project,
}: StudentProjectCardProps): ReactElement {
  const t = useTranslations("Projects");
  const title = t(`${project.id}.title`);

  return (
    <Card className="flex h-full flex-col overflow-hidden shadow-none dark:shadow-none">
      {project.image ? (
        <div
          className={cn(
            "relative isolate aspect-video w-full overflow-hidden",
            project.isCutout ? "bg-surface-tile" : "bg-surface-1",
          )}
        >
          <Photo
            src={project.image}
            alt={title}
            fill
            className={
              project.isCutout
                ? "object-contain mix-blend-multiply"
                : "object-cover"
            }
            sizes="(max-width: 640px) calc(100vw - 3rem), (max-width: 1024px) 50vw, 20rem"
          />
        </div>
      ) : null}
      <CardHeader className="mt-4">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{t(`${project.id}.description`)}</CardDescription>
        <p className="mt-1 text-xs tracking-wide text-ink-3">
          {project.tags.join(" · ")}
        </p>
      </CardHeader>
    </Card>
  );
}
