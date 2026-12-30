// Passage de la bobine 2D à la bobine 3D : la trajectoire à l'écran est reprojetée dans la scène, à une profondeur qui glisse
// jusqu'au point d'impact. L'image est donc la même avant et après le passage, quels que soient le zoom, la perspective et
// le décalage d'image de la caméra.
import * as BABYLON from 'babylonjs';
import type { ScreenBox } from '@/utils/spoolToss';
import { isOver, type PlateTop } from './spoolBody';

const { Vector3 } = BABYLON;

/** Vue figée au lâcher : tourner la caméra pendant le vol ne dévie pas la bobine. Pixels de la fenêtre. */
export interface SpoolLens {
  toWorld: (x: number, y: number, depth: number) => BABYLON.Vector3;
  /** Point de la fenêtre où se voit un point de la scène ; `null` derrière la caméra. */
  toScreen: (p: BABYLON.Vector3) => { x: number; y: number } | null;
  depthOf: (p: BABYLON.Vector3) => number;
  mmPerPx: (depth: number) => number;
  /** Orientation d'un objet vu de face : X à droite, Y en haut, Z vers le fond. */
  facing: BABYLON.Quaternion;
}

export function spoolLens(view: BABYLON.Matrix, projection: BABYLON.Matrix, box: ScreenBox): SpoolLens {
  const frozen = view.clone();
  const back = BABYLON.Matrix.Invert(frozen);
  const m = Float64Array.from(projection.m);
  const at = (i: number) => m[i] ?? 0;
  // w = z en perspective, 1 en orthographique ; les termes 8, 9, 12 et 13 portent le décalage d'image.
  const w = (depth: number) => depth * at(11) + at(15);
  const facing = new BABYLON.Quaternion();
  back.decompose(undefined, facing);
  const inView = (p: BABYLON.Vector3) => Vector3.TransformCoordinates(p, frozen);
  return {
    facing,
    toWorld: (x, y, depth) => {
      const nx = ((x - box.left) / box.width) * 2 - 1;
      const ny = 1 - ((y - box.top) / box.height) * 2;
      const vx = (nx * w(depth) - depth * at(8) - at(12)) / at(0);
      const vy = (ny * w(depth) - depth * at(9) - at(13)) / at(5);
      return Vector3.TransformCoordinates(new Vector3(vx, vy, depth), back);
    },
    toScreen: (p) => {
      const v = inView(p);
      if (w(v.z) <= 1e-6) return null;
      const nx = (v.x * at(0) + v.z * at(8) + at(12)) / w(v.z);
      const ny = (v.y * at(5) + v.z * at(9) + at(13)) / w(v.z);
      return { x: box.left + ((nx + 1) / 2) * box.width, y: box.top + ((1 - ny) / 2) * box.height };
    },
    depthOf: (p) => inView(p).z,
    mmPerPx: (depth) => (2 * w(depth)) / (at(5) * box.height),
  };
}

/** Profondeur où le rayon du pixel atteint la hauteur `y` ; `null` s'il ne descend pas vers elle (vue de dessous, horizon). */
function depthAtHeight(lens: SpoolLens, x: number, y: number, height: number): number | null {
  const near = lens.toWorld(x, y, 1).y;
  const slope = lens.toWorld(x, y, 2).y - near;
  if (slope > -1e-5) return null;
  const depth = 1 + (height - near) / slope;
  return lens.mmPerPx(depth) > 0 ? depth : null;
}

/** Plateau vu sous un pixel, s'il y en a un. */
export function plateUnder(lens: SpoolLens, x: number, y: number, tops: readonly PlateTop[]): PlateTop | null {
  const hit = (top: PlateTop) => {
    const depth = depthAtHeight(lens, x, y, top.y);
    if (depth === null) return false;
    const p = lens.toWorld(x, y, depth);
    return isOver(top, p.x, p.z);
  };
  return tops.find(hit) ?? null;
}

/** Plus grande bobine admise, en part du petit côté du plateau : vue de très loin, elle le couvrirait. */
const MAX_PLATE_SHARE = 0.45;

export interface Approach {
  /** Centre de la bobine à la part `k` (0 à 1) du chemin, quand l'écran la montre en (x, y). */
  place: (x: number, y: number, k: number) => BABYLON.Vector3;
  /** Rayon et demi-largeur à l'arrivée (mm). */
  radius: number;
  half: number;
  /** Agrandissement au départ : 1, ou plus quand la taille est plafonnée. */
  startScale: number;
  /** Pesanteur de la scène (mm/s²) qui donne la même chute à l'écran que `pxGravity`. */
  gravity: number;
}

interface ApproachInput {
  /** Écran : départ, impact, et chute (px) entre les deux. */
  from: { x: number; y: number };
  to: { x: number; y: number };
  size: { width: number; height: number };
  top: PlateTop;
  pxGravity: number;
}

/** Chemin de la bobine depuis sa place à l'écran jusqu'au plateau ; `null` si la vue ne le permet pas. */
export function planApproach(lens: SpoolLens, input: ApproachInput): Approach | null {
  const { from, to, size, top } = input;
  const ground = depthAtHeight(lens, to.x, to.y, top.y);
  if (ground === null) return null;
  const radiusAt = (depth: number) => (lens.mmPerPx(depth) * size.height) / 2;
  const end = depthAtHeight(lens, to.x, to.y, top.y + radiusAt(ground)) ?? ground;
  // Départ plus près de la caméra que l'arrivée, donc au-dessus du plateau : elle tombe dessus au lieu d'y glisser.
  const fall = Math.abs(to.y - from.y) * lens.mmPerPx(end);
  const high = depthAtHeight(lens, from.x, from.y, top.y + 2.4 * radiusAt(end) + 0.5 * fall);
  const start = high === null ? end : Math.min(end, Math.max(high, end - 0.4 * Math.abs(end)));
  const wanted = radiusAt(start);
  const radius = Math.min(wanted, MAX_PLATE_SHARE * Math.min(top.halfW, top.halfD));
  return {
    place: (x, y, k) => lens.toWorld(x, y, start + (end - start) * k * k),
    radius,
    half: (radius * size.width) / size.height,
    startScale: wanted / radius,
    gravity: input.pxGravity * lens.mmPerPx(end),
  };
}
