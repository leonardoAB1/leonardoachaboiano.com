import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import {
  ExperimentTable,
  type ExperimentText,
} from "@/components/projects/ExperimentTable";
import { LinkedText } from "@/components/projects/LinkedText";
import {
  type PictureText,
  StoryPictures,
} from "@/components/projects/StoryPictures";
import { Heading, Text } from "@/components/ui/Typography";
import type { MainProject } from "@/data/projects";

interface StoryStep {
  title: string;
  text: string;
  images?: PictureText[];
  experiment?: ExperimentText;
}

interface ProjectStoryProps {
  project: MainProject;
}

export function ProjectStory({ project }: ProjectStoryProps): ReactElement {
  const t = useTranslations("Projects");
  const steps = t.raw(`${project.id}.story`) as StoryStep[];

  return (
    <div className="flex flex-col gap-16">
      <Text size="lg" className="text-ink-1">
        <LinkedText text={t(`${project.id}.brief`)} />
      </Text>
      {steps.map((step, index) => {
        const images = project.storyImages?.[index];
        return (
          <section key={step.title} className="flex flex-col gap-4">
            <Heading as="h2" size="md">
              {step.title}
            </Heading>
            <Text className="text-ink-2">
              <LinkedText text={step.text} />
            </Text>
            {images && step.images ? (
              <div className="mt-4">
                <StoryPictures images={images} texts={step.images} />
              </div>
            ) : null}
            {step.experiment ? (
              <div className="mt-4">
                <ExperimentTable text={step.experiment} />
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
