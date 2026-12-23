import { useTranslations } from "next-intl";
import type { ReactElement } from "react";
import { PhotoWall } from "@/components/contact/PhotoWall";
import { Photo } from "@/components/ui/Photo";
import { Heading } from "@/components/ui/Typography";
import { siteConfig } from "@/lib/constants";

export function ContactPortrait(): ReactElement {
  const t = useTranslations("Common");

  return (
    <div className="relative isolate h-[62svh] min-h-80 overflow-clip bg-[#01383b] lg:sticky lg:top-0 lg:h-svh">
      <PhotoWall />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_45%,rgb(2_119_124/0.55),rgb(1_56_59/0.86)_75%)]" />
      <Photo
        src="/images/portrait-hero-person.webp"
        alt=""
        fill
        priority
        sizes="(max-width: 64rem) 95svh, 150svh"
        className="object-cover object-[66%_0] lg:object-[72%_0]"
      />
      <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#01383b] to-transparent px-6 pb-6 pt-28 text-white sm:px-8 lg:px-12 lg:pb-12">
        <Heading
          as="h1"
          size="xl"
          className="max-w-[9ch] break-normal text-[clamp(2.5rem,12vw,4.5rem)] leading-none text-white sm:text-[clamp(2.5rem,12vw,4.5rem)] lg:text-[clamp(3rem,5.6vw,5.5rem)]"
        >
          {siteConfig.name}
        </Heading>
        <p className="mt-3 text-white/90 lg:text-lg">{t("role")}</p>
      </div>
    </div>
  );
}
