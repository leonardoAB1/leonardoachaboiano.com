import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readdir, readFile, rename } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = "public/images";
const output = path.join(root, "sized");
// Vercel keeps this folder between builds, so only changed photos are made again.
const cache = ".next/cache/photo-sizes";
// The wall photos are already stored at display size.
const skipped = ["sized", "wall"];
// Picked to match the size and sharpness of what next/image served before.
const formats = { webp: { quality: 75 }, avif: { quality: 46, effort: 3 } };
// Grass and other fine texture makes large files, and hides stronger compression.
const texturedAvif = { quality: 35, effort: 6 };
const textured = [
  "projects/battery-trolley/cover.webp",
  "projects/battery-trolley/frame.webp",
  "projects/battery-trolley/loaded.webp",
];

const sizes = JSON.parse(await readFile("src/lib/photo-sizes.json", "utf8"));
const files = (await readdir(root, { recursive: true })).filter(
  (file) =>
    file.endsWith(".webp") && !skipped.includes(file.split(path.sep)[0]),
);
let made = 0;

function optionsFor(file, format) {
  const isTextured = textured.includes(file.split(path.sep).join("/"));
  return format === "avif" && isTextured ? texturedAvif : formats[format];
}

async function makePhoto(source, cached, width, format, options) {
  // Written under another name first, so a stopped build leaves no broken file.
  const partial = `${cached}.partial`;
  await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .toFormat(format, options)
    .toFile(partial);
  await rename(partial, cached);
  made++;
}

await mkdir(cache, { recursive: true });
await Promise.all(
  files.map(async (file) => {
    const source = await readFile(path.join(root, file));
    const target = path.join(output, file.replace(/\.webp$/, ""));
    await mkdir(path.dirname(target), { recursive: true });
    for (const format of Object.keys(formats)) {
      const options = optionsFor(file, format);
      const hash = createHash("sha256")
        .update(source)
        .update(JSON.stringify(options))
        .digest("hex")
        .slice(0, 24);
      for (const width of sizes) {
        const cached = path.join(cache, `${hash}-${width}.${format}`);
        if (!existsSync(cached)) {
          await makePhoto(source, cached, width, format, options);
        }
        await copyFile(cached, `${target}-${width}.${format}`);
      }
    }
  }),
);
console.log(`Photo sizes ready: ${files.length} photos, ${made} files made`);
