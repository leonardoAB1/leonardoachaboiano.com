import type { ReactElement } from "react";
import { Heading, Text } from "@/components/ui/Typography";
import { siteConfig, socialLinks } from "@/lib/constants";

interface ContactEmailLinkProps {
  title: string;
  description: string;
}

export function ContactEmailLink({
  title,
  description,
}: ContactEmailLinkProps): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <Heading as="h2" size="md">
        {title}
      </Heading>
      <Text>{description}</Text>
      <a
        href={socialLinks.email}
        className="w-fit text-lg font-medium text-brand underline underline-offset-4 transition-opacity duration-150 hover:opacity-80"
      >
        {siteConfig.email}
      </a>
    </div>
  );
}
