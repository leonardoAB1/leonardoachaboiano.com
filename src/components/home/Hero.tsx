"use client";

import { m, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { type ReactElement, useEffect, useRef } from "react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { buttonClasses } from "@/components/ui/Button";
import { Eyebrow, Heading, Text } from "@/components/ui/Typography";
import { HERO_NAME_ID } from "@/hooks/useHeroNameVisible";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTypewriter } from "@/hooks/useTypewriter";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/constants";
import { cn } from "@/lib/utils";

// Parallax tuning - the background plate drifts less than the foreground
// cutout, which reads as depth (the closer plane moves faster as the page
// scrolls past the hero). Distances are deliberately small: brand guidance
// is subtle motion only, not a dramatic effect. The _REDUCED pair scales the
// same effect down under prefers-reduced-motion rather than disabling it,
// following the precedent set in GlobeVisualization.
const PARALLAX_BG_PX = 18;
const PARALLAX_PERSON_PX = 42;
const PARALLAX_BG_PX_REDUCED = 8;
const PARALLAX_PERSON_PX_REDUCED = 18;
const PARALLAX_BG_SCALE = 1.06;
const PARALLAX_PERSON_SCALE = 1.12;

export function Hero(): ReactElement {
  const t = useTranslations("Home.Hero");
  const tCommon = useTranslations("Common");
  const heroRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  // Raw array read (not t()) because this is a list of phrases, not a single
  // translated string - same t.raw precedent used for Timeline entries in
  // src/lib/timeline-content.ts.
  const identities = t.raw("identities") as string[];
  const { text: typedText } = useTypewriter(identities, prefersReducedMotion);

  // scrollYProgress goes 0 -> 1 as the hero scrolls from "just entered the
  // top of the viewport" to "fully scrolled past" - i.e. exactly the range
  // during which a top-of-page hero is visible and scrolling away.
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgMax = prefersReducedMotion ? PARALLAX_BG_PX_REDUCED : PARALLAX_BG_PX;
  const personMax = prefersReducedMotion
    ? PARALLAX_PERSON_PX_REDUCED
    : PARALLAX_PERSON_PX;
  const bgY = useTransform(scrollYProgress, [0, 1], [0, bgMax]);
  const personY = useTransform(scrollYProgress, [0, 1], [0, personMax]);
  // Scale must grow from 1 (true native size, matching the pre-parallax
  // photo exactly) rather than being a constant - a fixed scale would zoom
  // the image at rest, before any scrolling happens.
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, PARALLAX_BG_SCALE]);
  const personScale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, PARALLAX_PERSON_SCALE],
  );

  // While the hero dominates the viewport, tint the page scrollbar in hero
  // colors (see .over-hero in globals.css) so the gutter doesn't cut a cream
  // strip into the teal panel - the scrollbar counterpart of the navbar's
  // overHero color switch. IntersectionObserver keeps this passive; the class
  // lives on <html> because that element owns the root scrollbar.
  useEffect(() => {
    const node = heroRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        document.documentElement.classList.toggle(
          "over-hero",
          entry.intersectionRatio >= 0.55,
        );
      },
      { threshold: [0.55] },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      // Route changes unmount the hero without a final observer callback.
      document.documentElement.classList.remove("over-hero");
    };
  }, []);

  return (
    <Section className="relative flex min-h-svh flex-col overflow-hidden bg-brand pb-12 pt-[calc(3.5rem+2rem)] sm:pb-16 sm:pt-[calc(3.5rem+2.5rem)] lg:justify-center">
      {/* Portrait — sky-focused on mobile, right-anchored on desktop. Two
          layers parallax at different rates for a depth cue: the background
          plate drifts less, the person cutout drifts more, both driven by
          the same heroRef scroll progress. Each inner layer is scaled up
          slightly beyond its absolute-inset-0 box so the translate never
          exposes an edge gap - scale (not a taller box) keeps object-cover's
          crop framing identical to a static image at rest. */}
      <div
        ref={heroRef}
        className="absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <m.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
          <Image
            src="/images/portrait-hero-background.webp"
            alt=""
            fill
            className="object-cover object-top lg:object-right-top"
            priority
            quality={75}
            sizes="100vw"
          />
        </m.div>
        <m.div
          style={{ y: personY, scale: personScale }}
          className="absolute inset-0"
        >
          <Image
            src="/images/portrait-hero-person.webp"
            alt=""
            fill
            className="object-cover object-top lg:object-right-top"
            priority
            quality={75}
            sizes="100vw"
          />
        </m.div>
      </div>

      {/* Text content — in normal flow, stacks above absolute layers via DOM order */}
      <Container className="relative flex max-w-7xl flex-1 flex-col lg:block lg:flex-none">
        {/* The entrance is plain CSS, so the text shows before any JavaScript
            has loaded. */}
        <div className="flex max-w-xl flex-1 flex-col gap-8">
          <Eyebrow className="rise-in text-white/70">{tCommon("role")}</Eyebrow>
          <div className="rise-in flex flex-col gap-3 [animation-delay:80ms]">
            <Heading
              as="h1"
              id={HERO_NAME_ID}
              size="xl"
              className="break-normal text-white text-[clamp(1.625rem,6.5vw,3rem)] leading-tight sm:text-[clamp(1.625rem,6.5vw,3rem)]"
            >
              {siteConfig.name}
            </Heading>
            {/* The typed text changes every few hundred ms, so assistive
                tech gets the full list once instead. */}
            <p className="min-h-8 text-xl font-medium text-white/90 sm:text-2xl">
              <span aria-hidden="true">
                {typedText}
                <span className="typewriter-cursor" />
              </span>
              <span className="sr-only">{identities.join(". ")}.</span>
            </p>
          </div>
          <Text
            className="rise-in max-w-64 text-white/80 [animation-delay:160ms] sm:max-w-none"
            size="lg"
          >
            {t("intro")}
          </Text>
          <div className="rise-in mt-auto flex flex-col gap-3 [animation-delay:240ms] sm:flex-row sm:items-center sm:gap-4 lg:mt-0">
            <Link
              className={cn(
                buttonClasses({ size: "lg", variant: "primary" }),
                "bg-white text-center text-brand hover:bg-white/90",
              )}
              href="/cv"
            >
              {t("viewCv")}
            </Link>
            <Link
              className={cn(
                buttonClasses({ size: "lg", variant: "secondary" }),
                "border-white/70 text-center text-white hover:border-white hover:bg-white/10",
              )}
              href="/contact"
            >
              {t("getInTouch")}
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
