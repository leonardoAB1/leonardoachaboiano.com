import { describe, expect, it } from "vitest";
import { photoSource } from "@/lib/photo-sizes";

const photo = "/images/projects/talos/climbing.webp";

describe("photoSource", () => {
  it("picks the smallest file that is wide enough", () => {
    expect(photoSource(photo, 384)).toBe(
      "/images/sized/projects/talos/climbing-384.webp",
    );
    expect(photoSource(photo, 750)).toBe(
      "/images/sized/projects/talos/climbing-1080.webp",
    );
  });

  it("uses the largest file for very wide screens", () => {
    expect(photoSource(photo, 3840)).toBe(
      "/images/sized/projects/talos/climbing-1920.webp",
    );
  });
});
