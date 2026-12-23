import { ArrowDownRight } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Typography";

interface ContactFrameProps {
  label: string;
  marqueeText: string;
  outlineText: string;
  children: ReactNode;
}

// Ruled sheet around the contact content. Borders cannot be scale-animated, so
// each line is its own 1px element that draws in, staggered so the grid
// appears to sketch itself.
export function ContactFrame({
  label,
  marqueeText,
  outlineText,
  children,
}: ContactFrameProps): ReactElement {
  // Two identical spans make the -50% marquee loop seamless.
  const marqueeLine = `${Array.from({ length: 4 }, () => marqueeText).join(" · ")} ·`;

  return (
    <div className="relative flex flex-1 flex-col overflow-clip">
      <div aria-hidden="true" className="pointer-events-none">
        <span className="rule-x draw-x absolute inset-x-0 top-0" />
        <span className="rule-x draw-x absolute inset-x-0 bottom-0 [animation-delay:100ms]" />
        <span className="rule-y draw-y absolute inset-y-0 left-0" />
        <span className="rule-y draw-y absolute inset-y-0 right-0 [animation-delay:100ms]" />
      </div>

      <div className="relative flex h-10 shrink-0">
        <span
          aria-hidden="true"
          className="rule-x draw-x absolute inset-x-0 bottom-0 [animation-delay:120ms]"
        />
        <div
          aria-hidden="true"
          className="relative w-14 shrink-0 sm:w-36"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, rgb(2 119 124 / 0.2) 0px, rgb(2 119 124 / 0.2) 2px, transparent 2px, transparent 10px)",
          }}
        >
          <span className="rule-y draw-y absolute inset-y-0 right-0 [animation-delay:200ms]" />
        </div>
        <div className="sweep-rule relative flex items-center gap-3 px-4 sm:px-6">
          <span
            aria-hidden="true"
            className="rule-y draw-y absolute inset-y-0 right-0 [animation-delay:200ms]"
          />
          <Eyebrow as="span" className="whitespace-nowrap">
            {label}
          </Eyebrow>
          <span
            aria-hidden="true"
            className="size-5 shrink-0 rounded-full bg-brand"
          />
        </div>
      </div>

      <div className="relative flex flex-1 flex-col justify-center">
        {/* Hollow lettering that draws its own outline. Only where the side
            margin is wide enough to hold it. */}
        <svg
          aria-hidden="true"
          className="outline-draw pointer-events-none absolute -bottom-3 -left-4 hidden h-40 w-96 select-none overflow-visible font-serif text-9xl font-bold xl:block"
        >
          <text x="0" y="130">
            {outlineText}
          </text>
        </svg>
        {children}
      </div>

      <div aria-hidden="true" className="relative flex h-10 shrink-0">
        <span className="rule-x draw-x absolute inset-x-0 top-0 [animation-delay:150ms]" />
        <div className="min-w-0 flex-1 overflow-hidden">
          <div className="marquee-track h-full items-center">
            <span className="whitespace-nowrap pr-6 text-xs font-semibold uppercase tracking-[0.24em] text-accent/60">
              {marqueeLine}
            </span>
            <span className="whitespace-nowrap pr-6 text-xs font-semibold uppercase tracking-[0.24em] text-accent/60">
              {marqueeLine}
            </span>
          </div>
        </div>
        <div className="relative flex size-10 shrink-0 items-center justify-center">
          <span className="rule-y draw-y absolute inset-y-0 left-0 [animation-delay:200ms]" />
          <ArrowDownRight size={16} className="text-accent" />
        </div>
      </div>
    </div>
  );
}
