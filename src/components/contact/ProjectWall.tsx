import Image from "next/image";
import type { ReactElement } from "react";
import { wallColumns } from "@/data/contact-links";
import { cn } from "@/lib/utils";

// Four copies per column: the loop moves by one of them, so the other three
// always cover the panel, even on tall screens.
const COPIES = ["a", "b", "c", "d"];

export function ProjectWall(): ReactElement {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid grid-cols-3 gap-2 overflow-clip px-2 lg:gap-3 lg:px-3"
    >
      {wallColumns.map((photos, column) => (
        <div
          key={photos[0]}
          className={cn(
            "wall-drift flex h-max flex-col",
            column === 1 && "[animation-direction:reverse]",
          )}
        >
          {COPIES.flatMap((copy) =>
            photos.map((photo) => (
              <div key={`${copy}-${photo}`} className="pb-2 lg:pb-3">
                <div className="relative aspect-[4/5] overflow-hidden rounded-lg">
                  <Image
                    src={`/images/projects/${photo}.webp`}
                    alt=""
                    fill
                    sizes="(max-width: 64rem) 33vw, 18vw"
                    className="object-cover grayscale"
                  />
                </div>
              </div>
            )),
          )}
        </div>
      ))}
    </div>
  );
}
