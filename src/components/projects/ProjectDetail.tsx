import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { ReactElement, ReactNode } from "react";
import { Eyebrow, Heading, Text } from "@/components/ui/Typography";
import type { MainProject } from "@/data/projects";
import { Link } from "@/i18n/navigation";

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

interface ProjectDetailProps {
  project: MainProject;
}

export function ProjectDetail({ project }: ProjectDetailProps): ReactElement {
  const t = useTranslations("Projects");
  const title = t(`${project.id}.title`);
  const work = t.raw(`${project.id}.work`) as string[];

  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <Link
          href="/projects"
          className="flex w-fit items-center gap-2 text-sm text-ink-3 transition-colors hover:text-brand"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {t("labels.back")}
        </Link>
        <Eyebrow className="mt-4">{t(`${project.id}.context`)}</Eyebrow>
        <Heading as="h1" size="xl">
          {title}
        </Heading>
        <Text size="lg" className="max-w-2xl">
          {t(`${project.id}.description`)}
        </Text>
      </header>

      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_18rem]">
        <div className="flex max-w-2xl flex-col gap-9">
          <section className="flex flex-col gap-3">
            <Heading as="h2" size="md">
              {t("labels.problem")}
            </Heading>
            <Text className="text-ink-2">{t(`${project.id}.problem`)}</Text>
          </section>
          <section className="flex flex-col gap-3">
            <Heading as="h2" size="md">
              {t(project.team ? "labels.work" : "labels.workOwn")}
            </Heading>
            <ul className="flex list-disc flex-col gap-2 pl-5 leading-7 text-ink-2 marker:text-brand">
              {work.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </section>
          <section className="flex flex-col gap-3">
            <Heading as="h2" size="md">
              {t("labels.result")}
            </Heading>
            <Text className="text-ink-2">{t(`${project.id}.result`)}</Text>
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          {project.image ? (
            <Image
              src={project.image}
              alt={title}
              width={576}
              height={432}
              sizes="(max-width: 1024px) 100vw, 18rem"
              className="h-auto w-full rounded-lg"
            />
          ) : null}
          <dl className="border-b border-border">
            <Fact label={t("labels.role")}>{t(`${project.id}.role`)}</Fact>
            <Fact label={t("labels.technologies")}>
              {project.tags.join(", ")}
            </Fact>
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
        </aside>
      </div>
    </article>
  );
}
