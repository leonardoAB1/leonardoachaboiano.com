import type { ReactElement, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
}

export function AnimatedSection({
  children,
  className,
}: AnimatedSectionProps): ReactElement {
  return <div className={cn("reveal", className)}>{children}</div>;
}
