"use client";

import Image, { type ImageProps } from "next/image";
import type { ReactElement } from "react";
import { photoSource } from "@/lib/photo-sizes";

type PhotoProps = Omit<ImageProps, "loader" | "src" | "quality"> & {
  src: string;
};

// next/image for the site's own photos. The sizes are made during the build, so
// no visitor waits for the server to resize one.
export function Photo({ alt, ...props }: PhotoProps): ReactElement {
  return (
    <Image
      {...props}
      alt={alt}
      loader={({ src, width }) => photoSource(src, width)}
    />
  );
}
