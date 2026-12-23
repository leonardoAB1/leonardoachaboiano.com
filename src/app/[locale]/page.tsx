import { setRequestLocale } from "next-intl/server";
import type { ReactElement } from "react";
import { ContactCTA } from "@/components/home/ContactCTA";
import { EngineeringPhilosophy } from "@/components/home/EngineeringPhilosophy";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { Hero } from "@/components/home/Hero";
import { ClientMessages } from "@/components/shared/ClientMessages";
import type { Locale } from "@/i18n/routing";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<ReactElement> {
  const { locale } = await params;
  // Enable static rendering for this locale (next-intl requirement when using
  // useTranslations in descendant components without dynamic APIs).
  setRequestLocale(locale);

  return (
    <div className="-mt-14 relative overflow-clip">
      <ClientMessages paths={["Common", "Home.Hero"]}>
        <Hero />
      </ClientMessages>
      <FeaturedProjects />
      <EngineeringPhilosophy />
      <ContactCTA />
    </div>
  );
}
