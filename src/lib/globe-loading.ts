import type { Texture } from "three";
import { GLOBE_TEXTURES } from "@/lib/globe-textures";

type TextureName = keyof typeof GLOBE_TEXTURES;
type GlobeBitmaps = Record<TextureName, ImageBitmap>;
type GlobeTextures = Record<TextureName, Texture>;

// Bitmaps are unpacked off the main thread. A plain <img> texture is unpacked
// on it, which froze the page for about 0.3 s.
async function loadBitmap(url: string): Promise<ImageBitmap> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Globe texture failed: ${url}`);
  return createImageBitmap(await response.blob(), {
    imageOrientation: "flipY",
    premultiplyAlpha: "none",
    colorSpaceConversion: "none",
  });
}

export async function loadGlobeBitmaps(): Promise<GlobeBitmaps> {
  const [blueMarble, topology, night, clouds] = await Promise.all([
    loadBitmap(GLOBE_TEXTURES.blueMarble),
    loadBitmap(GLOBE_TEXTURES.topology),
    loadBitmap(GLOBE_TEXTURES.night),
    loadBitmap(GLOBE_TEXTURES.clouds),
  ]);
  return { blueMarble, topology, night, clouds };
}

export function makeGlobeTextures(
  THREE: typeof import("three"),
  bitmaps: GlobeBitmaps,
): GlobeTextures {
  const makeTexture = (bitmap: ImageBitmap, isColor = false): Texture => {
    const texture = new THREE.Texture(bitmap);
    // The bitmap is already flipped; WebGL ignores flipY for bitmaps.
    texture.flipY = false;
    if (isColor) texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  };
  return {
    blueMarble: makeTexture(bitmaps.blueMarble, true),
    topology: makeTexture(bitmaps.topology),
    night: makeTexture(bitmaps.night, true),
    clouds: makeTexture(bitmaps.clouds),
  };
}

// Gives the browser a frame to handle scrolling and clicks between steps.
export function nextFrame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}
