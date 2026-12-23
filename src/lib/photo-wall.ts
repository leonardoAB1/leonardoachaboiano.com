import { wallPhotos } from "@/data/photo-wall";

const COLUMNS = 3;
const ROWS = 6;

function shuffle(items: string[], random: () => number): string[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Draws a new mix without repeats. Every third photo in a column is a place,
// one row lower in each column, so places stay spread over the wall.
export function pickWallColumns(
  random: () => number = Math.random,
): string[][] {
  const built = shuffle(wallPhotos.built, random);
  const places = shuffle(wallPhotos.places, random);

  return Array.from({ length: COLUMNS }, (_, column) =>
    Array.from({ length: ROWS }, (_, row) => {
      const source = row % 3 === column ? places : built;
      return source.pop() ?? "";
    }),
  );
}
