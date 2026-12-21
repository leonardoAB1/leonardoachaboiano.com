import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import type { Project } from "@/data/projects";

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
        <div className="relative aspect-video w-full overflow-hidden bg-surface-1">
          <Image
            src={project.image}
            alt={title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
