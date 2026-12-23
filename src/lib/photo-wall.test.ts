import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wallPhotos } from "@/data/photo-wall";
import { pickWallColumns } from "@/lib/photo-wall";

const folder = "public/images/wall";

describe("photo wall", () => {
  it("lists exactly the photos in the folder", () => {
    const listed = [...wallPhotos.built, ...wallPhotos.places];
    expect(listed.map((name) => `${name}.webp`).sort()).toEqual(
      readdirSync(folder).sort(),
    );
  });

  it("fills every column without repeating a photo", () => {
    for (let run = 0; run < 200; run++) {
      const columns = pickWallColumns();
      expect(columns.map((column) => column.length)).toEqual([6, 6, 6]);
      const photos = columns.flat();
      expect(photos).not.toContain("");
      expect(new Set(photos).size).toBe(18);
    }
  });

  it("puts two places in every column", () => {
    for (const column of pickWallColumns()) {
      const places = column.filter((name) => wallPhotos.places.includes(name));
      expect(places).toHaveLength(2);
    }
  });

  it("changes the mix with the random numbers", () => {
    expect(pickWallColumns(() => 0.1)).not.toEqual(pickWallColumns(() => 0.9));
  });
});
