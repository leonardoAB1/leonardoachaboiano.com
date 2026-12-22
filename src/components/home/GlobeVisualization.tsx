"use client";

import { m } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  CanvasTexture,
  Material,
  Mesh,
  MeshPhongMaterial,
  Object3D,
  PerspectiveCamera,
  Quaternion,
  Sprite,
  SpriteMaterial,
  Texture,
  TubeGeometry,
  WebGLRenderer,
} from "three";
import { GlobePlaceholder } from "@/components/home/GlobePlaceholder";
import { airports, flightRoutes } from "@/data/flight-routes";
import { visitedPlaces } from "@/data/places-visited";
import { timelineEntries } from "@/data/timeline";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { GLOBE_TEXTURES } from "@/lib/globe-textures";
import { cn } from "@/lib/utils";

type ThreeNamespace = typeof import("three");

interface CareerArc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
}

interface GlobeLabelDatum {
  lat: number;
  lng: number;
  label: string;
  // career: the selected timeline location (teal); place: a hovered place he
  // has been (yellow).
  kind: "career" | "place";
}

interface GlobeInstance extends Object3D {
  htmlElementsData: (data: GlobeLabelDatum[]) => GlobeInstance;
  htmlElement: (fn: (d: GlobeLabelDatum) => HTMLElement) => GlobeInstance;
  htmlAltitude: (alt: number) => GlobeInstance;
  globeMaterial: () => Material;
  onGlobeReady: (cb: () => void) => void;
}

interface MarkerSprite extends Sprite {
  userData: { baseSize: number; index: number };
}

const MATERIAL_TEXTURE_SLOTS = [
  "map",
  "bumpMap",
  "normalMap",
  "specularMap",
  "emissiveMap",
  "alphaMap",
  "aoMap",
  "lightMap",
] as const;

type MaterialTextureSlot = (typeof MATERIAL_TEXTURE_SLOTS)[number];

interface GlobeVisualizationProps {
  activeIndex: number;
  // Localized location label for each timeline entry, same order. Shown as
  // an HTML tag while the pointer is over that entry's marker. Resolved by the
  // parent (which has the translations) so this heavy three.js component
  // stays free of i18n hooks.
  careerLabels?: string[];
  // Called when the user clicks a location marker on the globe, with the
  // timeline index to select. Optional: when omitted (e.g. the read-only modal
  // globe) the markers stay non-interactive. This is the globe -> timeline
  // direction that complements the timeline -> globe `activeIndex` prop.
  onSelectIndex?: (index: number) => void;
  // Localized hover labels for visitedPlaces, same order ("Kraków, Poland").
  // Resolved by the parent for the same reason as careerLabels. Without them
  // the yellow dots still show, just without a hover label.
  placeLabels?: string[];
}

// Career arcs: unique location transitions in chronological order
const CAREER_ARCS = [
  // Santa Cruz → Kamloops (Rotary Youth Exchange, 2018)
  {
    startLat: -17.7833,
    startLng: -63.1821,
    endLat: 50.6745,
    endLng: -120.3273,
  },
  // Kamloops → Santa Cruz (return from exchange, 2019)
  {
    startLat: 50.6745,
    startLng: -120.3273,
    endLat: -17.7833,
    endLng: -63.1821,
  },
  // Santa Cruz → Stafa (Bolivia to Switzerland, career move 2024)
  { startLat: -17.7833, startLng: -63.1821, endLat: 47.2292, endLng: 8.73 },
  // Stafa → Basel (within Switzerland)
  { startLat: 47.2292, startLng: 8.73, endLat: 47.5596, endLng: 7.5886 },
];

// Places he has been and the plane routes he flew form a second layer with
// the same look as the career one, in yellow instead of teal. three-globe only
// supports one .arcsData() call, so career arcs and flight routes share one
// array; `kind` picks the colour per arc.
interface GlobeArc extends CareerArc {
  kind: "career" | "flight";
}

// Yellow counterparts of the career colours: PLACE_GLOW plays the role of the
// bright marker cyan (#02fffe), PLACE_DEEP the role of the arc and label teal
// (#02777C).
const PLACE_GLOW = "#ffd84a";
const PLACE_DEEP = "#b8860b";

// Arc width in globe units at the default camera distance. The animation loop
// rescales the tubes with zoom so they keep this width on screen.
const ARC_STROKE = 0.4;

// three-globe's default globe radius, and the camera's starting distance from
// the centre (sqrt(40^2 + 320^2)).
const GLOBE_RADIUS = 100;
const DEFAULT_CAM_DIST = Math.hypot(40, 320);

// Zoom limits, as camera distance from the centre. The closest stays 30 above
// the surface: closer in, the tallest arcs (up to 40 above) pass right next
// to the camera and cross the view as thick bars.
const MIN_CAM_DIST = GLOBE_RADIUS + 30;
const MAX_CAM_DIST = 520;

// Size factor for the markers and arcs, 1 at the starting zoom. What the eye
// sees follows the distance to the globe's surface, not to its centre: fully
// zoomed in, the camera is 130 from the centre but only 30 from the surface.
// Scaling by this keeps dots and lines the same size on screen at every zoom.
function zoomScale(camDist: number): number {
  return (camDist - GLOBE_RADIUS) / (DEFAULT_CAM_DIST - GLOBE_RADIUS);
}

const ALL_ARCS: GlobeArc[] = [
  ...CAREER_ARCS.map((arc) => ({ ...arc, kind: "career" as const })),
  ...flightRoutes.map(([from, to]) => ({
    startLat: airports[from][0],
    startLng: airports[from][1],
    endLat: airports[to][0],
    endLng: airports[to][1],
    kind: "flight" as const,
  })),
];

// Arc altitude proportional to the great-circle angle between endpoints.
// Close locations (Stafa→Basel, ~22 km) get a nearly flat arc;
// distant ones (SC→Stafa, ~11 000 km / ~91°) get a moderate rise.
// Formula: sin(angle/2) × 0.4 — naturally scales from 0 to 0.4.
function naturalArcAltitude(d: {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
}): number {
  const r = Math.PI / 180;
  const lat1 = d.startLat * r;
  const lat2 = d.endLat * r;
  const dLng = (d.endLng - d.startLng) * r;
  const cosA =
    Math.sin(lat1) * Math.sin(lat2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.cos(dLng);
  const angle = Math.acos(Math.max(-1, Math.min(1, cosA)));
  // Minimum of 0.015 so very short arcs (Stafa→Basel) stay visible when zoomed in
  return Math.max(0.015, Math.sin(angle / 2) * 0.4);
}

// Camera is at (0, 40, 320) → looks down at angle atan2(40,320) ≈ 7.1° from equator.
// That 7.1° is the latitude that appears at the visual centre when rotation.x = 0.
const CAM_ELEVATION = Math.atan2(40, 320); // ≈ 0.124 rad

// Build the globe-orientation quaternion for a given location.
// Computed as Q_x(lat − CAM_ELEVATION) × Q_y(−lng) via direct half-angle products,
// matching the XYZ Euler convention used by globe.rotation.order. Order matters:
// Q_y is applied to the marker first (bringing its longitude to the prime meridian),
// then Q_x tilts that meridian-aligned point down to the camera's visual centre.
// Three.js Quaternion constructor takes (x, y, z, w).
function latLngToQuat(THREE: ThreeNamespace, latDeg: number, lngDeg: number) {
  const lng = -(lngDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180 - CAM_ELEVATION;
  const cy = Math.cos(lng / 2),
    sy = Math.sin(lng / 2);
  const cx = Math.cos(lat / 2),
    sx = Math.sin(lat / 2);
  return new THREE.Quaternion(cy * sx, sy * cx, sx * sy, cy * cx);
}

// Convert lat/lng/altitude to Three.js local XYZ within the globe's coordinate space.
// Matches three-globe's internal polar2Cartesian formula exactly (verified from source):
//   theta = (90 - lng) * π/180, NOT the standard (lng + 180) convention.
// Using any other formula shifts dots by ~90° relative to the globe surface.
function latLngToLocal(lat: number, lng: number, alt: number) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (90 - lng) * (Math.PI / 180);
  const R = 100 * (1 + alt);
  const phiSin = Math.sin(phi);
  return {
    x: R * phiSin * Math.cos(theta),
    y: R * Math.cos(phi),
    z: R * phiSin * Math.sin(theta),
  };
}

// Create a canvas-based radial gradient texture that simulates a glowing light source.
// The gradient has four stops: solid bright core → solid inner → mid glow → transparent edge.
// This gives a "hot core + diffuse halo" look rather than a simple linear fade.
// THREE is passed as a parameter to avoid module-level import (SSR safety).
function makeGlowTexture(
  THREE: ThreeNamespace,
  hexColor: string,
  alpha: number,
  size = 128,
): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2d canvas context unavailable");
  }
  const c = size / 2;
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  const grad = ctx.createRadialGradient(c, c, 0, c, c, c);
  grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
  grad.addColorStop(0.25, `rgba(${r},${g},${b},${alpha * 0.85})`);
  grad.addColorStop(0.6, `rgba(${r},${g},${b},${alpha * 0.3})`);
  grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function loadTexture(THREE: ThreeNamespace, url: string): Promise<Texture> {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(url, resolve, undefined, reject);
  });
}

const GLOBE_FADE_EASE = [0.22, 1, 0.36, 1] as const;
const GLOBE_FADE_CSS_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const GLOBE_FADE_DURATION_S = 0.65;
const GLOBE_FADE_DURATION_MS = 650;
const GLOBE_FADE_REDUCED_S = 0.15;
const GLOBE_FADE_REDUCED_MS = 150;

function scheduleReveal(callback: () => void): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}

// Build THREE.Sprite objects for each timeline location and add them to the globe.
// Sprites are billboards: they always face the camera regardless of globe rotation,
// so the gradient always reads correctly. depthTest:true ensures the opaque globe
// sphere occludes sprites on the back face (correct visibility without extra logic).
function buildSprites(
  activeIdx: number,
  scale: number,
  THREE: ThreeNamespace,
  globe: Object3D,
  activeTex: CanvasTexture,
  inactiveTex: CanvasTexture,
): MarkerSprite[] {
  return timelineEntries.map((entry, i) => {
    const isActive = i === activeIdx;
    const alt = isActive ? 0.025 : 0.01;
    const pos = latLngToLocal(entry.coordinates[0], entry.coordinates[1], alt);
    const mat = new THREE.SpriteMaterial({
      map: isActive ? activeTex : inactiveTex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat) as MarkerSprite;
    sprite.position.set(pos.x, pos.y, pos.z);
    const baseSize = isActive ? 8 : 4;
    sprite.scale.setScalar(baseSize * scale);
    sprite.userData = { baseSize, index: i };
    globe.add(sprite);
    return sprite;
  });
}

// Yellow markers, one per visited place, the size of an inactive career
// marker. Kept out of spritesRef: the click hit-test only reads spritesRef, so
// these can never select a timeline entry. userData.index is the place's index
// in visitedPlaces, used by the hover hit-test to pick its label.
function buildPlaceSprites(
  scale: number,
  THREE: ThreeNamespace,
  globe: Object3D,
  tex: CanvasTexture,
): MarkerSprite[] {
  return visitedPlaces.map((place, i) => {
    const pos = latLngToLocal(place.coordinates[0], place.coordinates[1], 0.01);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat) as MarkerSprite;
    sprite.position.set(pos.x, pos.y, pos.z);
    const baseSize = 4;
    sprite.scale.setScalar(baseSize * scale);
    sprite.userData = { baseSize, index: i };
    globe.add(sprite);
    return sprite;
  });
}

// Maximum pointer-to-marker screen distance (px) that still counts as a hit.
// Markers are small billboards, so a generous radius makes them easy to click.
const MARKER_HIT_RADIUS_PX = 22;
// Pointer travel (px) below which a press-release counts as a click rather than
// a drag, so rotating the globe never accidentally selects a location.
const CLICK_MOVE_THRESHOLD_PX = 5;

// Timeline entries that share identical coordinates (e.g. five Santa Cruz roles)
// render as overlapping markers. Grouping their indices - kept in the original
// newest-first order - lets a click on that stacked marker step through the
// co-located entries. Computed once at module load since the timeline is static.
const COORD_GROUPS: number[][] = (() => {
  const byCoord = new Map<string, number[]>();
  timelineEntries.forEach((entry, i) => {
    const key = `${entry.coordinates[0]},${entry.coordinates[1]}`;
    const group = byCoord.get(key);
    if (group) group.push(i);
    else byCoord.set(key, [i]);
  });
  return Array.from(byCoord.values());
})();

// Decide which entry a marker click selects. The first click on a location
// selects its newest role (group[0]; timelineEntries is newest-first); clicking
// again while already at that location advances to the next co-located entry
// (wrapping), so repeated clicks step through every role there.
function resolveSelection(clickedIndex: number, activeIndex: number): number {
  const group = COORD_GROUPS.find((g) => g.includes(clickedIndex));
  if (!group || group.length === 1) return clickedIndex;
  const activePos = group.indexOf(activeIndex);
  if (activePos === -1) return group[0];
  return group[(activePos + 1) % group.length];
}

export function GlobeVisualization({
  activeIndex,
  careerLabels,
  onSelectIndex,
  placeLabels,
}: GlobeVisualizationProps) {
  const [isReady, setIsReady] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const fadeDuration = prefersReducedMotion
    ? GLOBE_FADE_REDUCED_S
    : GLOBE_FADE_DURATION_S;
  const fadeMsRef = useRef(GLOBE_FADE_DURATION_MS);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mutable state shared between the two effects via refs (no re-renders needed).
  const globeRef = useRef<GlobeInstance | null>(null);
  const cameraRef = useRef<PerspectiveCamera | null>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  // Stores the THREE module so Effect 1 can call buildSprites without re-importing.
  const threeRef = useRef<ThreeNamespace | null>(null);
  // Sprites rebuilt on activeIndex change; shared textures are allocated once.
  const spritesRef = useRef<MarkerSprite[]>([]);
  const activeMarkerTexRef = useRef<CanvasTexture | null>(null);
  const inactiveMarkerTexRef = useRef<CanvasTexture | null>(null);
  // Place markers: built once at globe-init and never rebuilt on activeIndex
  // changes (places are static, unlike the timeline markers above).
  const placeSpritesRef = useRef<MarkerSprite[]>([]);
  const placeMarkerTexRef = useRef<CanvasTexture | null>(null);
  // Index in visitedPlaces of the dot under the pointer, or -1.
  const hoveredPlaceRef = useRef(-1);
  const placeLabelsRef = useRef(placeLabels);
  // Target orientation in SO(3). Null until the init effect loads THREE.
  const targetQuatRef = useRef<Quaternion | null>(null);
  const camPosRef = useRef({ x: 0, y: 40, z: 320 });
  // Current zoomScale, so markers rebuilt while zoomed in get the right size.
  const zoomScaleRef = useRef(1);
  // Populated by the init effect; called by Effect 1 to clear drag momentum
  // before setting a new programmatic target so the two don't fight each other.
  const stopMomentumRef = useRef<() => void>(() => {});
  // Resets the camera back to the Z axis at the current zoom level when a new
  // location is selected, so the zoom-toward-location offset doesn't carry over.
  const resetCamToAxisRef = useRef<() => void>(() => {});
  // Tracks activeIndex for the animation loop (which runs as a closure and
  // can't read the prop directly after it changes).
  const activeIndexRef = useRef(activeIndex);
  const careerLabelsRef = useRef(careerLabels);
  // Timeline index of the career marker under the pointer, or -1.
  const hoveredCareerRef = useRef(-1);
  // Init effect runs once and closes over this ref, so the pointer handlers
  // always call the current onSelectIndex without re-creating the globe.
  const onSelectIndexRef = useRef(onSelectIndex);

  // Keep the "latest value" refs in sync after every render rather than
  // mutating them during render - refs are only supposed to be written from
  // effects or event handlers, since a render can in principle run more than
  // once (e.g. Strict Mode) before it commits. No dependency array: this
  // effect intentionally reruns after every commit, since these refs exist
  // purely so long-lived closures elsewhere (the rAF loop, pointer handlers,
  // async texture loading in Effect 2) can read the current prop values
  // without forcing Effect 2 to re-create the whole three.js scene whenever
  // a prop changes.
  useEffect(() => {
    fadeMsRef.current = prefersReducedMotion
      ? GLOBE_FADE_REDUCED_MS
      : GLOBE_FADE_DURATION_MS;
    activeIndexRef.current = activeIndex;
    careerLabelsRef.current = careerLabels;
    onSelectIndexRef.current = onSelectIndex;
    placeLabelsRef.current = placeLabels;
  });

  // Labels shown on the globe: only for the marker under the pointer, a
  // career location (teal) or a visited place (yellow). Reads refs only, so it is stable and safe
  // to call from the init effect's long-lived handlers.
  const buildLabels = useCallback((): GlobeLabelDatum[] => {
    const labels: GlobeLabelDatum[] = [];
    const career = hoveredCareerRef.current;
    const careerLabel = careerLabelsRef.current?.[career];
    if (career !== -1 && careerLabel) {
      const entry = timelineEntries[career];
      labels.push({
        lat: entry.coordinates[0],
        lng: entry.coordinates[1],
        label: careerLabel,
        kind: "career",
      });
    }
    const hovered = hoveredPlaceRef.current;
    const hoverLabel = placeLabelsRef.current?.[hovered];
    if (hovered !== -1 && hoverLabel) {
      const place = visitedPlaces[hovered];
      labels.push({
        lat: place.coordinates[0],
        lng: place.coordinates[1],
        label: hoverLabel,
        kind: "place",
      });
    }
    return labels;
  }, []);

  // ── Effect 1: react to activeIndex changes ───────────────────────────────
  // Separated from the init effect so changes don't re-create the globe.
  useEffect(() => {
    if (
      !globeRef.current ||
      !threeRef.current ||
      !activeMarkerTexRef.current ||
      !inactiveMarkerTexRef.current
    )
      return;

    activeIndexRef.current = activeIndex;
    // Kill any drag momentum so it doesn't fight the programmatic target.
    stopMomentumRef.current();
    // Snap camera target back to Z axis so the zoom-toward-location offset
    // from a previous entry doesn't carry over to the new one.
    resetCamToAxisRef.current();

    const entry = timelineEntries[activeIndex];

    // Quaternion slerp in the animation loop picks the shortest arc automatically.
    targetQuatRef.current = latLngToQuat(
      threeRef.current,
      entry.coordinates[0],
      entry.coordinates[1],
    );

    // Remove old sprites and dispose their materials.
    // Shared glow textures are NOT disposed here - only on full component cleanup.
    const globe = globeRef.current;
    spritesRef.current.forEach((s) => {
      globe.remove(s);
      (s.material as SpriteMaterial).dispose();
    });
    // Rebuild sprites reusing the pre-built shared textures.
    spritesRef.current = buildSprites(
      activeIndex,
      zoomScaleRef.current,
      threeRef.current,
      globeRef.current,
      activeMarkerTexRef.current,
      inactiveMarkerTexRef.current,
    );
  }, [activeIndex]);

  // ── Effect 2: initialise Three.js + three-globe (runs once) ─────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;

    // Collect all cleanup callbacks so the return function is comprehensive.
    // Blog recommendation: use a cleanupFns array to prevent GPU memory leaks.
    const cleanupFns: Array<() => void> = [];

    (async () => {
      // Dynamic imports prevent SSR errors (three-globe uses `window` at module level).
      const [ThreeGlobeModule, THREE, { CSS2DRenderer }] = await Promise.all([
        import("three-globe"),
        import("three"),
        // three-globe draws its HTML labels as CSS2DObjects, which only appear
        // when a CSS2DRenderer renders the scene alongside the WebGL renderer.
        import("three/examples/jsm/renderers/CSS2DRenderer.js"),
      ]);

      if (cancelled) return; // component unmounted before imports resolved

      // Store THREE module so Effect 1 can call buildSprites on activeIndex change.
      threeRef.current = THREE;

      const ThreeGlobe = ThreeGlobeModule.default;
      const W = container.offsetWidth;
      const H = container.offsetHeight;

      // ── Renderer ──────────────────────────────────────────────────────────
      // alpha:true lets the canvas be transparent so the page background shows
      // through in both light and dark mode. The container CSS clips it to a
      // circle so there is no visible rectangle.
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(W, H);
      renderer.setClearColor(0x000000, 0); // fully transparent
      const canvas = renderer.domElement;
      canvas.style.opacity = "0";
      canvas.style.pointerEvents = "none";
      container.appendChild(canvas);
      rendererRef.current = renderer;

      // Label overlay for the career and place labels. It sits on top of the
      // canvas and never takes pointer events, so dragging and clicking the
      // globe work through it. Hidden objects (the globe before its reveal)
      // hide their labels too.
      const labelRenderer = new CSS2DRenderer();
      labelRenderer.setSize(W, H);
      const labelLayer = labelRenderer.domElement;
      labelLayer.style.position = "absolute";
      labelLayer.style.inset = "0";
      labelLayer.style.pointerEvents = "none";
      if (getComputedStyle(container).position === "static") {
        container.style.position = "relative";
      }
      container.appendChild(labelLayer);

      // ── Scene ─────────────────────────────────────────────────────────────
      const scene = new THREE.Scene();

      // ── Camera ────────────────────────────────────────────────────────────
      // Offset Y slightly so the view tilts toward the northern hemisphere,
      // matching the mockup perspective.
      const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 2000);
      camera.position.set(0, 40, 320);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;
      camPosRef.current = { x: 0, y: 40, z: 320 };
      zoomScaleRef.current = 1;

      // ── Lighting ──────────────────────────────────────────────────────────
      // Soft neutral sky so the Blue Marble texture reads in its natural colours.
      // Sky=pale blue (matches real sky light), ground=deep navy (ocean ambient).
      scene.add(new THREE.HemisphereLight(0xaac4dd, 0x223344, 2.2));
      // Warm-white "sun" from upper-left: kept weak so it contributes direction
      // without creating a harsh terminator line.
      const sun = new THREE.DirectionalLight(0xfff5e8, 0.6);
      sun.position.set(-2, 1.5, 1);
      scene.add(sun);

      // ── Three-Globe ───────────────────────────────────────────────────────
      const initialActiveIndex = activeIndexRef.current;
      const entry = timelineEntries[initialActiveIndex];

      const globe = new ThreeGlobe({
        waitForGlobeReady: true,
        animateIn: false,
      })
        // NASA Blue Marble: daytime composite, natural land colours
        .globeImageUrl(GLOBE_TEXTURES.blueMarble)
        // Subtle bump map adds surface topology relief
        .bumpImageUrl(GLOBE_TEXTURES.topology)
        .showAtmosphere(true)
        .atmosphereColor("#02e0e8") // bright cyan glow, matches mockup ring
        .atmosphereAltitude(0.28)
        // Career journey arcs (Bolivia → Stafa → Basel) in teal, plus the
        // plane routes in yellow, both with the same animated dashes.
        .arcsData(ALL_ARCS)
        .arcStartLat("startLat")
        .arcStartLng("startLng")
        .arcEndLat("endLat")
        .arcEndLng("endLng")
        .arcColor((d: object) =>
          (d as GlobeArc).kind === "flight"
            ? [PLACE_DEEP, PLACE_DEEP]
            : ["#02777C", "#02777C"],
        )
        .arcAltitude((d) => naturalArcAltitude(d as GlobeArc))
        .arcStroke(ARC_STROKE)
        .arcDashLength(0.35)
        .arcDashGap(0.15)
        .arcDashAnimateTime(2400)
        .arcsTransitionDuration(400);

      // HTML label overlay: uses three-globe's built-in projected DOM elements.
      // Always configured, since place hover labels show even when the career
      // label is off; buildLabels decides what is in it.
      globe
        .htmlElementsData(buildLabels())
        .htmlElement((d) => {
          const datum = d as GlobeLabelDatum;
          const deep = datum.kind === "place" ? PLACE_DEEP : "#02777C";
          const el = document.createElement("div");
          el.style.cssText = [
            "display:flex",
            "align-items:center",
            "gap:6px",
            "pointer-events:none",
            "white-space:nowrap",
          ].join(";");

          const dot = document.createElement("span");
          dot.style.cssText = `width:8px;height:8px;border-radius:50%;background:${deep};flex-shrink:0;box-shadow:0 0 6px ${deep}`;

          const tag = document.createElement("span");
          tag.style.cssText = [
            datum.kind === "place"
              ? "background:rgba(184,134,11,0.85)"
              : "background:rgba(2,119,124,0.82)",
            datum.kind === "place" ? "color:#fff8e0" : "color:#e0fafa",
            "padding:3px 9px",
            "border-radius:4px",
            "font-size:11px",
            "font-family:var(--font-sans,system-ui)",
            "letter-spacing:0.03em",
            "box-shadow:0 2px 10px rgba(0,0,0,0.5)",
          ].join(";");
          tag.textContent = datum.label;

          el.appendChild(dot);
          el.appendChild(tag);
          return el;
        })
        .htmlAltitude(0.04);

      // XYZ order ensures globe.rotation decompositions elsewhere (label anchors,
      // atmosphere) are consistent with the Q_x * Q_y quaternion convention -
      // Y (longitude) is applied to local vertices first, then X (latitude tilt),
      // which is the only order that centres off-meridian locations correctly.
      globe.rotation.order = "XYZ";
      // Snap to the initial orientation via quaternion - no accumulated angle state.
      const initQuat = latLngToQuat(
        THREE,
        entry.coordinates[0],
        entry.coordinates[1],
      );
      globe.quaternion.copy(initQuat);
      targetQuatRef.current = initQuat.clone();
      // Non-null alias: targetQuatRef is always set for the lifetime of this effect.
      // Using a typed alias avoids non-null assertions throughout the closures below.
      const tq = targetQuatRef as { current: Quaternion };

      // Boost the night texture's apparent brightness by adding self-illumination.
      // MeshPhongMaterial.emissive adds a constant colour independent of lighting,
      // making city lights visible even on the globe's "unlit" dark side.
      // Cloud mesh — declared here so the animate() closure can read it.
      let cloudMesh: Mesh | null = null;

      globe.onGlobeReady(() => {
        void (async () => {
          if (cancelled) return;

          const mat = globe.globeMaterial() as MeshPhongMaterial;
          mat.specular = new THREE.Color(0x000000);
          mat.shininess = 0;
          mat.needsUpdate = true;

          try {
            const [nightTex, cloudTex] = await Promise.all([
              loadTexture(THREE, GLOBE_TEXTURES.night),
              loadTexture(THREE, GLOBE_TEXTURES.clouds),
            ]);
            if (cancelled) return;

            nightTex.colorSpace = THREE.SRGBColorSpace;
            mat.emissiveMap = nightTex;
            mat.emissive = new THREE.Color(1, 1, 1);
            mat.emissiveIntensity = 0.8;
            mat.needsUpdate = true;

            const geo = new THREE.SphereGeometry(102, 64, 64);
            const cloudMat = new THREE.MeshPhongMaterial({
              map: cloudTex,
              alphaMap: cloudTex,
              transparent: true,
              opacity: 0.9,
              depthWrite: false,
            });
            cloudMesh = new THREE.Mesh(geo, cloudMat);
            globe.add(cloudMesh);
          } catch {
            if (cancelled) return;
          }

          // Build shared glow textures once - reused on every activeIndex change.
          activeMarkerTexRef.current = makeGlowTexture(THREE, "#02fffe", 1.0);
          inactiveMarkerTexRef.current = makeGlowTexture(
            THREE,
            "#02fffe",
            0.55,
          );
          spritesRef.current = buildSprites(
            initialActiveIndex,
            zoomScaleRef.current,
            THREE,
            globe,
            activeMarkerTexRef.current,
            inactiveMarkerTexRef.current,
          );

          // Place markers: the inactive career glow in yellow, one shared
          // texture, built once here since places never change.
          placeMarkerTexRef.current = makeGlowTexture(THREE, PLACE_GLOW, 0.55);
          placeSpritesRef.current = buildPlaceSprites(
            zoomScaleRef.current,
            THREE,
            globe,
            placeMarkerTexRef.current,
          );

          if (!cancelled) {
            revealGlobe();
          }
        })();
      });

      globe.visible = false;
      scene.add(globe);
      globeRef.current = globe as unknown as GlobeInstance;

      const revealGlobe = (): void => {
        if (cancelled) return;
        renderer.render(scene, camera);
        scheduleReveal(() => {
          if (cancelled) return;
          globe.visible = true;
          renderer.render(scene, camera);
          const fadeMs = fadeMsRef.current;
          canvas.style.transition = `opacity ${fadeMs}ms ${GLOBE_FADE_CSS_EASE}`;
          canvas.style.opacity = "1";
          canvas.style.pointerEvents = "auto";
          setIsReady(true);
        });
      };

      // ── Pointer / wheel interaction ───────────────────────────────────────
      // Pointer Events API covers both mouse and touch in one set of handlers.
      // setPointerCapture keeps the drag alive even when the pointer leaves
      // the container (e.g. moving fast across the screen).
      let isDragging = false;
      let dragStartX = 0;
      let dragStartY = 0;
      // 3D target for camera position; all three components lerp smoothly each frame.
      let userCamVec = { x: 0, y: 40, z: camPosRef.current.z };

      // Quaternion rotation state - all orientation tracking lives in SO(3).
      // Pre-allocated to avoid per-frame / per-event heap allocation.
      const _yAxis = new THREE.Vector3(0, 1, 0);
      const _xAxis = new THREE.Vector3(1, 0, 0);
      const _qA = new THREE.Quaternion(); // scratch A
      const _qB = new THREE.Quaternion(); // scratch B
      const _identQuat = new THREE.Quaternion(); // permanent identity
      const velQuat = new THREE.Quaternion(); // per-frame angular velocity; identity = no momentum
      const _dragOriginQuat = new THREE.Quaternion(); // orientation at pointer-down
      let _dragOriginLatRad = 0; // latitude of drag origin (for X-clamp range)
      const _lastDragQuat = new THREE.Quaternion(); // target on the previous frame
      const _projVec = new THREE.Vector3(); // scratch for marker screen projection
      const _labelVec = new THREE.Vector3(); // scratch for label horizon test
      const globeRadius = globe.getGlobeRadius();

      // Find the timeline index of the location marker nearest the pointer, or
      // -1 if none is within MARKER_HIT_RADIUS_PX. Works in screen space:
      // project each marker to 2D and compare pixel distance. This is more
      // forgiving than raycasting the tiny billboard quads, and the marker count
      // is small so it stays cheap to run on every move. Markers on the far
      // hemisphere (occluded by the opaque globe) are skipped via the same
      // dot-product visibility test the wheel handler uses.
      // Also used for the yellow place dots, by passing their sprite list.
      const findMarkerAt = (
        clientX: number,
        clientY: number,
        sprites: MarkerSprite[] = spritesRef.current,
      ): number => {
        if (sprites.length === 0) return -1;
        const rect = container.getBoundingClientRect();
        const px = clientX - rect.left;
        const py = clientY - rect.top;
        let bestIndex = -1;
        let bestDist = MARKER_HIT_RADIUS_PX;
        for (const sprite of sprites) {
          sprite.getWorldPosition(_projVec);
          if (_projVec.dot(camera.position) <= 0) continue; // far hemisphere
          _projVec.project(camera); // mutates to normalized device coords
          const sx = (_projVec.x * 0.5 + 0.5) * rect.width;
          const sy = (-_projVec.y * 0.5 + 0.5) * rect.height;
          const dist = Math.hypot(sx - px, sy - py);
          if (dist < bestDist) {
            bestDist = dist;
            bestIndex = sprite.userData.index;
          }
        }
        return bestIndex;
      };

      // Expose to Effect 1 so clicking a location clears momentum immediately
      stopMomentumRef.current = () => {
        velQuat.identity();
      };

      // Expose to Effect 1 so selecting a new location resets the lateral camera
      // offset that accumulates when zooming toward an off-center location.
      // Projects the current camera position back onto the canonical Z-axis at
      // the same distance from the origin, preserving the Y:Z = 40:320 ratio so
      // the elevation angle CAM_ELEVATION assumes stays constant at any zoom
      // level. Without this, latLngToQuat targets the wrong latitude after a
      // zoom-toward-location and the new entry lands off the visual centre.
      resetCamToAxisRef.current = () => {
        const r = Math.hypot(
          camPosRef.current.x,
          camPosRef.current.y,
          camPosRef.current.z,
        );
        // Wheel handler clamps the camera distance from origin to
        // [MIN_CAM_DIST, MAX_CAM_DIST];
        // mirror that here so reset never escapes the allowed zoom band.
        const clampedR = Math.max(MIN_CAM_DIST, Math.min(MAX_CAM_DIST, r));
        const k = clampedR / Math.hypot(40, 320);
        userCamVec = { x: 0, y: 40 * k, z: 320 * k };
      };

      // zoomScale of the last marker and arc resize. Both start at 1.
      let lastZoomScale = 1;

      const onPointerDown = (e: PointerEvent) => {
        isDragging = true;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        // Snap the target to the globe's currently visible orientation so an
        // in-flight slerp doesn't jump the rest of the way the instant
        // lerpFactor flips to 1.0. The drag (or just-a-click) then starts
        // from where the user actually sees the globe, not its prior target.
        tq.current.copy(globe.quaternion);
        _dragOriginQuat.copy(tq.current);
        // Extract latitude of drag origin directly from quaternion components.
        // Formula for XYZ (Q_x * Q_y) convention: sin(lat) = 2*(w·x + y·z).
        const { w, x, y, z } = _dragOriginQuat;
        _dragOriginLatRad = Math.asin(
          Math.max(-1, Math.min(1, 2 * (w * x + y * z))),
        );
        _lastDragQuat.copy(tq.current);
        velQuat.identity();
        container.setPointerCapture(e.pointerId);
        container.style.cursor = "grabbing";
      };

      // Show the hover label of the marker under the pointer: a career
      // location or a yellow place dot, never both. Only touches the label
      // layer when the hovered marker actually changes.
      const setHovered = (careerIndex: number, placeIndex: number) => {
        if (
          hoveredCareerRef.current === careerIndex &&
          hoveredPlaceRef.current === placeIndex
        )
          return;
        hoveredCareerRef.current = careerIndex;
        hoveredPlaceRef.current = placeIndex;
        globe.htmlElementsData(buildLabels());
      };

      const onPointerMove = (e: PointerEvent) => {
        if (!isDragging) {
          // Not dragging: surface a pointer cursor when hovering a clickable
          // marker so it reads as interactive. Skipped when selection is off.
          const careerHit = findMarkerAt(e.clientX, e.clientY);
          if (onSelectIndexRef.current) {
            container.style.cursor = careerHit !== -1 ? "pointer" : "grab";
          }
          // Career markers win: a place label only shows when no career
          // marker is under the pointer. Place dots never change the cursor,
          // since they cannot be clicked.
          setHovered(
            careerHit,
            careerHit === -1
              ? findMarkerAt(e.clientX, e.clientY, placeSpritesRef.current)
              : -1,
          );
          return;
        }
        setHovered(-1, -1);

        // Uniform sensitivity: one globe-radius of pointer travel = 90° rotation.
        // The sphere fills ~78% of the container, so apparent radius ≈ height × 0.39.
        const sensitivity = Math.PI / 2 / (container.offsetHeight * 0.39);
        const deltaLng = (e.clientX - dragStartX) * sensitivity;
        const deltaLat = -((e.clientY - dragStartY) * sensitivity);

        // Clamp latitude delta to keep the globe within ±90° (prevents polar flip).
        const clampedLat = Math.max(
          -Math.PI / 2 - _dragOriginLatRad,
          Math.min(Math.PI / 2 - _dragOriginLatRad, deltaLat),
        );

        // Q_new = Q_x(Δlat) * Q_origin * Q_y(Δlng)
        // Pre-multiplying Q_x adds to the latitude; post-multiplying Q_y adds to
        // the longitude. Matches the new Q_x * Q_y convention - X is the outer
        // rotation (world-frame tilt), Y is the inner (globe-frame spin).
        _qA.setFromAxisAngle(_yAxis, deltaLng);
        _qB.setFromAxisAngle(_xAxis, clampedLat);
        tq.current.copy(_dragOriginQuat).premultiply(_qB).multiply(_qA);
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!isDragging) return;
        isDragging = false;
        container.releasePointerCapture(e.pointerId);
        container.style.cursor = "grab";

        // A press-release that barely moved is a click, not a drag: select the
        // entry at the marker under the pointer (globe -> timeline). The first
        // click picks the newest role there; repeated clicks cycle the rest.
        const moved = Math.hypot(
          e.clientX - dragStartX,
          e.clientY - dragStartY,
        );
        if (moved < CLICK_MOVE_THRESHOLD_PX && onSelectIndexRef.current) {
          const hit = findMarkerAt(e.clientX, e.clientY);
          if (hit !== -1) {
            onSelectIndexRef.current(
              resolveSelection(hit, activeIndexRef.current),
            );
          }
        }
      };

      // Zoom with scroll wheel. passive:false required to call preventDefault.
      // If the active location is on the camera-facing hemisphere, moves the camera
      // toward that 3D point rather than purely along the Z axis. This creates a
      // "zoom toward the selected city" feel, similar to how map apps zoom to cursor.
      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        // Cap per-event delta so high-resolution trackpads don't jump wildly.
        const step =
          Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 80) * 0.25;

        const activeEntry = timelineEntries[activeIndexRef.current];
        const local = latLngToLocal(
          activeEntry.coordinates[0],
          activeEntry.coordinates[1],
          0,
        );
        // Rotate local position into world space using the globe's current rotation.
        // The globe has no translation - only rotation - so applyEuler is sufficient.
        const worldVec = new THREE.Vector3(
          local.x,
          local.y,
          local.z,
        ).applyEuler(globe.rotation);
        const camVec = new THREE.Vector3(
          userCamVec.x,
          userCamVec.y,
          userCamVec.z,
        );

        // dot > 0: location and camera are on the same side of the globe (visible).
        if (worldVec.dot(camVec) > 0) {
          // Direction from camera toward the surface point.
          const dir = worldVec.clone().sub(camVec).normalize();
          // step > 0 (scroll down) = zoom out = move away (addScaledVector with -step < 0)
          // step < 0 (scroll up)   = zoom in  = move toward (addScaledVector with -step > 0)
          const newPos = camVec.addScaledVector(dir, -step);
          const dist = newPos.length();
          if (dist < MIN_CAM_DIST) newPos.multiplyScalar(MIN_CAM_DIST / dist);
          if (dist > MAX_CAM_DIST) newPos.multiplyScalar(MAX_CAM_DIST / dist);
          userCamVec = { x: newPos.x, y: newPos.y, z: newPos.z };
        } else {
          // Active location is not on the camera-facing hemisphere (not in
          // view): zoom straight toward the centre of the screen. Scaling the
          // camera's distance from the origin keeps it on the same view ray
          // (the camera always looks at origin), so the current visual centre
          // stays fixed - unlike a world-Z nudge, which drifts the view when
          // the camera is off-axis from a prior zoom-toward-location.
          const curDist = camVec.length();
          const newDist = Math.max(
            MIN_CAM_DIST,
            Math.min(MAX_CAM_DIST, curDist + step),
          );
          camVec.multiplyScalar(newDist / curDist);
          userCamVec = { x: camVec.x, y: camVec.y, z: camVec.z };
        }
      };

      container.addEventListener("pointerdown", onPointerDown);
      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerup", onPointerUp);
      container.addEventListener("pointercancel", onPointerUp);
      const onPointerLeave = () => setHovered(-1, -1);
      container.addEventListener("pointerleave", onPointerLeave);
      container.addEventListener("wheel", onWheel, { passive: false });
      container.style.cursor = "grab";

      // ── Visibility tracking ───────────────────────────────────────────────
      // Pause rendering when the globe is scrolled out of view or the tab is
      // hidden. The RAF keeps ticking (cheap early-return) so the loop resumes
      // instantly without a restart when the globe comes back into view.
      let globeInView = true;
      const visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          globeInView = entry.isIntersecting;
        },
        { threshold: 0 },
      );
      visibilityObserver.observe(container);

      // ── Animation loop ────────────────────────────────────────────────────
      let rafId = 0;

      function animate() {
        rafId = requestAnimationFrame(animate);
        if (!globeInView || document.hidden) return;

        // lerpFactor=1.0 during drag: globe follows pointer with zero lag.
        // lerpFactor=0.05 for programmatic timeline transitions: cinematic ease.
        const lerpFactor = isDragging ? 1.0 : 0.05;
        // Quaternion slerp always picks the shortest arc on SO(3) — no shortestPath
        // arithmetic needed and no sensitivity to accumulated angle drift.
        globe.quaternion.slerp(tq.current, lerpFactor);

        // ── Momentum ─────────────────────────────────────────────────────────
        if (isDragging) {
          // Velocity = right-relative delta quaternion from last frame to this one.
          // velQuat = Q_last⁻¹ * Q_now; applied as post-multiply it correctly
          // advances both longitude and latitude in their respective directions.
          velQuat.copy(_lastDragQuat).invert().multiply(tq.current);
          _lastDragQuat.copy(tq.current);
        } else if (velQuat.w < 1 - 1e-10) {
          // Coasting: advance the target by the velocity quaternion, then decay.
          tq.current.multiply(velQuat);

          // Pole clamp: sin(lat) = 2*(w·x + y·z) for Q_x*Q_y quaternions.
          // If latitude would exceed ±90°, reconstruct and kill all momentum.
          // At the pole, longitude is encoded by atan2(z, x) since x = s_α·c_β
          // and z = s_α·s_β when s_α ≠ 0.
          const { w: qw, x: qx, y: qy, z: qz } = tq.current;
          const sinLat = 2 * (qw * qx + qy * qz);
          if (Math.abs(sinLat) > 1 - 1e-6) {
            const lng = Math.atan2(qz, qx);
            _qA.setFromAxisAngle(_yAxis, lng);
            _qB.setFromAxisAngle(_xAxis, (Math.sign(sinLat) * Math.PI) / 2);
            tq.current.copy(_qB).multiply(_qA);
            velQuat.identity();
          }

          // Decay velocity toward identity — halves every ~5 frames at 60 fps.
          velQuat.slerp(_identQuat, 0.12);
        }

        // Smooth lerp toward the 3D camera target. All three components move
        // together so zoom-toward-location and zoom-toward-Z-axis both feel smooth.
        camPosRef.current.x += (userCamVec.x - camPosRef.current.x) * 0.06;
        camPosRef.current.y += (userCamVec.y - camPosRef.current.y) * 0.06;
        camPosRef.current.z += (userCamVec.z - camPosRef.current.z) * 0.06;
        camera.position.set(
          camPosRef.current.x,
          camPosRef.current.y,
          camPosRef.current.z,
        );
        // Re-aim at globe center each frame. Normally camera direction is fixed,
        // but when X/Y offset from zoom-toward-location is in play the view must
        // be updated so the globe stays centered on screen.
        camera.lookAt(0, 0, 0);

        // Keep markers and arcs the same size on screen at every zoom level,
        // resizing them when the zoom has changed by more than 4%.
        const camDist = camera.position.length();
        const zoom = zoomScale(camDist);
        if (Math.abs(zoom / lastZoomScale - 1) > 0.04) {
          lastZoomScale = zoom;
          zoomScaleRef.current = zoom;
          spritesRef.current.forEach((sprite) => {
            sprite.scale.setScalar(sprite.userData.baseSize * zoom);
          });
          placeSpritesRef.current.forEach((sprite) => {
            sprite.scale.setScalar(sprite.userData.baseSize * zoom);
          });

          // Arc tubes are sized in globe units. Rebuilding only the tube
          // shape keeps each arc's material, so the dash animation carries on
          // without a jump. Going through three-globe's arcStroke would reset
          // the dashes instead.
          const radius = (ARC_STROKE / 2) * zoom;
          globe.traverse((obj) => {
            const mesh = obj as Mesh;
            if (mesh.geometry?.type !== "TubeGeometry") return;
            const old = mesh.geometry as TubeGeometry;
            const { path, tubularSegments, radialSegments, closed } =
              old.parameters;
            const tube = new THREE.TubeGeometry(
              path,
              tubularSegments,
              radius,
              radialSegments,
              closed,
            );
            tube.setAttribute("color", old.getAttribute("color"));
            tube.setAttribute("relDistance", old.getAttribute("relDistance"));
            old.dispose();
            mesh.geometry = tube;
          });
        }

        // Slow atmospheric drift: clouds move independently of the globe surface.
        if (cloudMesh) cloudMesh.rotation.y += 0.00025;

        renderer.render(scene, camera);

        // The label layer is flat HTML on top of the canvas, so the globe
        // never covers it. Hide each label whose place has turned past the
        // horizon: a point on the sphere faces the camera only when
        // p · c > R² (p the point, c the camera, R the globe radius).
        const horizon = globeRadius * globeRadius;
        globe.traverse((obj) => {
          if (!(obj as { isCSS2DObject?: boolean }).isCSS2DObject) return;
          obj.getWorldPosition(_labelVec);
          obj.visible = _labelVec.dot(camera.position) > horizon;
        });
        labelRenderer.render(scene, camera);
      }

      animate();

      // ── Resize handler ────────────────────────────────────────────────────
      const ro = new ResizeObserver(() => {
        const w = container.offsetWidth;
        const h = container.offsetHeight;
        renderer.setSize(w, h);
        labelRenderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      });
      ro.observe(container);

      // ── Cleanup registration ──────────────────────────────────────────────
      // Comprehensive teardown prevents GPU memory leaks (each leaked WebGL
      // context occupies ~200 MB of GPU memory and browsers cap them at ~16).
      cleanupFns.push(
        // 1. Stop the render loop
        () => cancelAnimationFrame(rafId),
        // 2. Remove interaction listeners
        () => container.removeEventListener("pointerdown", onPointerDown),
        () => container.removeEventListener("pointermove", onPointerMove),
        () => container.removeEventListener("pointerup", onPointerUp),
        () => container.removeEventListener("pointercancel", onPointerUp),
        () => container.removeEventListener("pointerleave", onPointerLeave),
        () => container.removeEventListener("wheel", onWheel),
        // 3. Stop watching container size and visibility
        () => ro.disconnect(),
        () => visibilityObserver.disconnect(),
        // 4. Dispose shared marker textures and sprite list
        () => {
          activeMarkerTexRef.current?.dispose();
          activeMarkerTexRef.current = null;
          inactiveMarkerTexRef.current?.dispose();
          inactiveMarkerTexRef.current = null;
          spritesRef.current = [];
        },
        // 4b. Dispose place markers: shared texture plus each sprite's own
        // material (THREE.Sprite doesn't extend Mesh, so the generic scene
        // traversal in step 5 below never reaches these).
        () => {
          placeMarkerTexRef.current?.dispose();
          placeMarkerTexRef.current = null;
          placeSpritesRef.current.forEach((s) => {
            (s.material as SpriteMaterial).dispose();
          });
          placeSpritesRef.current = [];
          hoveredPlaceRef.current = -1;
          hoveredCareerRef.current = -1;
        },
        // 5. Traverse scene and dispose all GPU resources
        () =>
          scene.traverse((obj: Object3D) => {
            if (!(obj instanceof THREE.Mesh)) return;
            obj.geometry?.dispose();
            const mats: Material[] = Array.isArray(obj.material)
              ? obj.material
              : [obj.material];
            for (const m of mats) {
              if (!m) continue;
              const textured = m as Material &
                Partial<Record<MaterialTextureSlot, Texture>>;
              for (const slot of MATERIAL_TEXTURE_SLOTS) {
                textured[slot]?.dispose();
              }
              m.dispose();
            }
          }),
        // 6. Dispose the WebGL renderer (releases the WebGL context)
        () => renderer.dispose(),
        // 7. Remove the <canvas> element that the renderer appended
        () => {
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
          if (container.contains(labelLayer)) {
            container.removeChild(labelLayer);
          }
        },
        // 8. Null refs so Effect 1 doesn't attempt updates after teardown
        () => {
          globeRef.current = null;
          cameraRef.current = null;
          rendererRef.current = null;
          threeRef.current = null;
        },
        () => setIsReady(false),
      );
    })();

    return () => {
      cancelled = true;
      for (const fn of cleanupFns) {
        fn();
      }
    };
    // buildLabels is stable (useCallback with no deps), so this still runs once.
  }, [buildLabels]);

  return (
    <div className="relative h-full w-full">
      <m.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: 1 }}
        animate={{ opacity: isReady ? 0 : 1 }}
        transition={{ duration: fadeDuration, ease: GLOBE_FADE_EASE }}
      >
        <GlobePlaceholder />
      </m.div>
      <div
        ref={containerRef}
        className={cn(
          // touch-pan-y lets vertical swipes scroll the page (the globe can sit
          // mid-hero on mobile); horizontal swipes still reach the drag handlers.
          "absolute inset-0 h-full w-full touch-pan-y",
          !isReady && "pointer-events-none",
        )}
      />
    </div>
  );
}
