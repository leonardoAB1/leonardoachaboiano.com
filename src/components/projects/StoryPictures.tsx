import type { ReactElement } from "react";
import { LinkedText } from "@/components/projects/LinkedText";
import { Photo } from "@/components/ui/Photo";
import type { ProjectImage } from "@/data/projects";
import { storyPhotoSizes } from "@/lib/photo-sizes";
import { cn } from "@/lib/utils";

export interface PictureText {
  alt: string;
  caption?: string;
}

interface StoryPicturesProps {
  images: ProjectImage[];
  texts: PictureText[];
}

// One row of pictures that fills the content width. Each picture grows with
// its aspect ratio, so all pictures in the row share one height. A pair is
// stacked on phones; three or more small pictures stay in a row.
export function StoryPictures({
  images,
  texts,
}: StoryPicturesProps): ReactElement {
  const isPair = images.length === 2;

  return (
    <div
      className={cn(
        "flex gap-2 sm:gap-4",
        isPair && "max-sm:flex-col max-sm:gap-6",
      )}
    >
      {images.map((image, index) => {
        const text = texts[index];
        return (
          <figure
            key={image.src}
            className={cn(
              "flex min-w-0 flex-col gap-3",
              isPair ? "sm:basis-0" : "basis-0",
            )}
            style={{
              flexGrow: images.length === 1 ? 1 : image.width / image.height,
            }}
          >
            <Photo
              src={image.src}
              alt={text.alt}
              width={image.width}
              height={image.height}
              sizes={storyPhotoSizes(images, index)}
              className={cn(
                "w-full rounded-lg",
                images.length === 1 &&
                  !image.isWhole &&
                  "aspect-[3/2] object-cover object-[50%_15%]",
              )}
            />
            {text.caption ? (
              <figcaption className="text-sm leading-6 text-ink-3">
                <LinkedText text={text.caption} />
              </figcaption>
            ) : null}
          </figure>
        );
      })}
    </div>
  );
}
