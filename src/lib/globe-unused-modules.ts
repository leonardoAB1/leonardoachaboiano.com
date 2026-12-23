// three-globe imports a second renderer (three/webgpu, three/tsl) and a hexagon
// grid (h3-js) for heatmap and hexagon layers. The CV globe has neither, so
// next.config.ts points those imports here to keep them out of the download.
function unused(): never {
  throw new Error("This part of three-globe is left out, see next.config.ts");
}

export const StorageInstancedBufferAttribute = unused;
export const WebGPURenderer = unused;
export const latLngToCell = unused;
export const cellToLatLng = unused;
export const cellToBoundary = unused;
export const polygonToCells = unused;
