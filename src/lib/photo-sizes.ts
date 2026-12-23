import sizes from "@/lib/photo-sizes.json";

// Files written by scripts/generate-photo-sizes.mjs before every build.
export function photoSource(src: string, width: number): string {
  const size = sizes.find((candidate) => candidate >= width) ?? sizes.at(-1);
  return src
    .replace("/images/", "/images/sized/")
    .replace(/\.webp$/, `-${size}.webp`);
}
