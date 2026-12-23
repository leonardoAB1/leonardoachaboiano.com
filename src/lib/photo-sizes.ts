import sizes from "@/lib/photo-sizes.json";

// Files written by scripts/generate-photo-sizes.mjs before every build.
export function photoSource(src: string, width: number): string {
  const size = sizes.find((candidate) => candidate >= width) ?? sizes.at(-1);
  return src
    .replace("/images/", "/images/sized/")
    .replace(/\.webp$/, `-${size}.webp`);
}

interface PhotoShape {
  width: number;
  height: number;
}

// Pictures side by side share the row by their shape; a pair stacks on phones.
export function storyPhotoSizes(photos: PhotoShape[], index: number): string {
  const ratios = photos.map((photo) => photo.width / photo.height);
  const share = ratios[index] / ratios.reduce((sum, ratio) => sum + ratio, 0);
  const phone =
    photos.length <= 2
      ? "calc(100vw - 3rem)"
      : `calc((100vw - 3rem) * ${share.toFixed(2)})`;
  return `(max-width: 640px) ${phone}, (max-width: 1024px) calc((100vw - 4rem) * ${share.toFixed(2)}), ${Math.ceil(60 * share)}rem`;
}
