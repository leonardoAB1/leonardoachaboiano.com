"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface ScrollRowProps {
  header: ReactNode;
  previousLabel: string;
  nextLabel: string;
  children: ReactNode;
}

const buttonClassName =
  "flex size-11 items-center justify-center rounded-full border border-ink-3/60 text-ink-1 transition-colors hover:border-ink-4 hover:bg-surface-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:border-ink-3/60 aria-disabled:hover:bg-transparent";

// Sideways row of <li> cards. The browser does the scrolling and snapping, so
// swiping, trackpads and arrow keys work without code; this adds the buttons.
export function ScrollRow({
  header,
  previousLabel,
  nextLabel,
  children,
}: ScrollRowProps): ReactElement {
  const rowRef = useRef<HTMLUListElement>(null);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);

  const updateEnds = useCallback((): void => {
    const row = rowRef.current;
    if (!row) return;
    setIsAtStart(row.scrollLeft <= 1);
    setIsAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const observer = new ResizeObserver(updateEnds);
    observer.observe(row);
    return () => observer.disconnect();
  }, [updateEnds]);

  const move = (direction: 1 | -1): void => {
    const row = rowRef.current;
    row?.scrollBy({ left: direction * row.clientWidth * 0.8 });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-end justify-between gap-6">
        {header}
        {/* aria-disabled instead of disabled, so the button keeps the focus
            when the row reaches its end. */}
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button
            type="button"
            aria-label={previousLabel}
            aria-disabled={isAtStart}
            onClick={() => move(-1)}
            className={buttonClassName}
          >
            <ArrowLeft aria-hidden="true" className="size-5" />
          </button>
          <button
            type="button"
            aria-label={nextLabel}
            aria-disabled={isAtEnd}
            onClick={() => move(1)}
            className={buttonClassName}
          >
            <ArrowRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
      <ul
        ref={rowRef}
        onScroll={updateEnds}
        className="scrollbar-hide -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto scroll-smooth px-6 pb-1 motion-reduce:scroll-auto sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:px-0"
      >
        {children}
      </ul>
    </div>
  );
}
