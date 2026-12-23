"use client";

import Image from "next/image";
import { type ReactElement, useState } from "react";
import { useIsClient } from "@/hooks/useIsClient";
import { pickWallColumns } from "@/lib/photo-wall";
import { cn } from "@/lib/utils";

// Three copies per column: the loop moves by one of them, so the other two
// always cover the panel, even on tall screens.
const COPIES = ["a", "b", "c"];

// The page is prerendered, so the draw waits for the browser. Otherwise every
// visitor would get the mix from the last build.
export function PhotoWall(): ReactElement | null {
  return useIsClient() ? <RandomPhotoWall /> : null;
}

// The files are already gray and at display size. Resizing on request would
// make the first visitor wait about a second for every photo of a new mix.
function RandomPhotoWall(): ReactElement {
  const [columns] = useState(() => pickWallColumns());

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 grid grid-cols-3 gap-2 overflow-clip px-2 transition-opacity duration-700 starting:opacity-0 lg:gap-3 lg:px-3"
    >
      {columns.map((photos, column) => (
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
                    src={`/images/wall/${photo}.webp`}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover"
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
