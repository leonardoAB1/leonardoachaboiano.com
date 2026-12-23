import { describe, expect, it } from "vitest";
import { photoSource, storyPhotoSizes } from "@/lib/photo-sizes";

const photo = "/images/projects/talos/climbing.webp";

describe("photoSource", () => {
  it("picks the smallest file that is wide enough", () => {
    expect(photoSource(photo, 384)).toBe(
      "/images/sized/projects/talos/climbing-384.webp",
    );
    expect(photoSource(photo, 750)).toBe(
      "/images/sized/projects/talos/climbing-828.webp",
    );
  });

  it("uses the largest file for very wide screens", () => {
    expect(photoSource(photo, 3840)).toBe(
      "/images/sized/projects/talos/climbing-1920.webp",
    );
  });
});

describe("storyPhotoSizes", () => {
  const wide = { width: 1400, height: 700 };
  const tall = { width: 700, height: 700 };

  it("uses the full column for a single picture", () => {
    expect(storyPhotoSizes([wide], 0)).toContain("60rem");
  });

  it("splits the row by shape and stacks a pair on phones", () => {
    const sizes = storyPhotoSizes([wide, tall], 1);
    expect(sizes).toContain("(max-width: 640px) calc(100vw - 3rem)");
    expect(sizes).toMatch(/, 20rem$/);
  });

  it("keeps three pictures side by side on phones", () => {
    expect(storyPhotoSizes([tall, tall, tall], 0)).toContain(
      "(max-width: 640px) calc((100vw - 3rem) * 0.33)",
    );
  });
});
