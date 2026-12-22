"use client";

import { useEffect, useState } from "react";

export const HERO_NAME_ID = "hero-name";

// Tells the navbar whether the large name on the home page is on screen, so
// the name never shows twice. Starts as true: the server renders the page at
// the top, and the navbar name must not flash before hydration.
export function useHeroNameVisible(onHomePage: boolean): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const name = onHomePage ? document.getElementById(HERO_NAME_ID) : null;
    if (!name) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      // The top 56px (h-14) are covered by the navbar.
      { rootMargin: "-56px 0px 0px 0px" },
    );
    observer.observe(name);
    return () => {
      observer.disconnect();
      setVisible(true);
    };
  }, [onHomePage]);

  return onHomePage && visible;
}
