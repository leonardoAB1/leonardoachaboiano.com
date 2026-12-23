"use client";

import { useEffect, useState } from "react";

const IDLE_TIMEOUT_MS = 2000;

// True once the page has loaded and the browser is idle, so heavy extras do
// not compete with the first paint. Safari has no requestIdleCallback.
export function useAfterLoad(): boolean {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let cancelIdle = (): void => {};
    const onLoad = (): void => {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(() => setIsReady(true), {
          timeout: IDLE_TIMEOUT_MS,
        });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(() => setIsReady(true), 200);
        cancelIdle = () => clearTimeout(id);
      }
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      window.removeEventListener("load", onLoad);
      cancelIdle();
    };
  }, []);

  return isReady;
}
