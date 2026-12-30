// La bobine de l'AMS en volume : mêmes proportions, couleurs, spires et étiquette que son dessin (ams/AmsSpool.tsx, viewBox
// 55 × 100). Axe de la bobine : X ; étiquette tournée vers -Z, donc vers la caméra quand l'objet lui fait face.
import * as BABYLON from 'babylonjs';
import type { FilamentFinish } from '@/utils/filamentCatalog';
import { FLANGE_COLOR, STRANDS } from '../ams/spoolArt';
import { labelColor } from '../ams/amsLabelColor';

/** Préfixe des noms : le survol et la sélection des modèles l'ignorent (viewportPointer.ts). */
export const SPOOL_MESH_PREFIX = 'apexSpool';

const SEGMENTS = 72;
/** Rayons en part du rayon des joues, largeurs en part de la demi-largeur. */
const WOUND = 0.82;
const HOLE = 0.27;
const INNER = 1 - (2 * 7) / 55;

type Station = readonly [radius: number, x: number];

/** Surface de révolution autour de X : chaque segment du profil a sa propre normale, donc des arêtes nettes. */
function revolve(profile: readonly (readonly [Station, Station])[]): BABYLON.VertexData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (const [a, b] of profile) {
    const base = positions.length / 3;
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nr, nx] = [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
    for (let i = 0; i <= SEGMENTS; i++) {
      const angle = (i / SEGMENTS - 0.5) * 2 * Math.PI;
      const [y, z] = [Math.sin(angle), -Math.cos(angle)];
      [a, b].forEach(([r, x], end) => {
        positions.push(x, r * y, r * z);
        normals.push(nx, nr * y, nr * z);
        uvs.push(i / SEGMENTS, 1 - end);
      });
      if (i < SEGMENTS) {
        const k = base + 2 * i;
        indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
  }
  return Object.assign(new BABYLON.VertexData(), { positions, normals, uvs, indices });
}

/** Une joue pleine entre `x0` et `x1`, percée au centre. */
const flange = (x0: number, x1: number): [Station, Station][] => [
  [
    [1, x0],
    [1, x1],
  ],
  [
    [1, x1],
    [HOLE, x1],
  ],
  [
    [HOLE, x0],
    [1, x0],
  ],
];

/** Filament enroulé : couleur, spires, et le matériau écrit de bas en haut, comme sur la bobine de l'AMS. */
function paintFilament(scene: BABYLON.Scene, color: string, label: string): BABYLON.DynamicTexture {
  const [w, h] = [1024, 160];
  const texture = new BABYLON.DynamicTexture(`${SPOOL_MESH_PREFIX}Label`, { width: w, height: h }, scene, true);
  const ctx = texture.getContext() as CanvasRenderingContext2D;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  STRANDS.forEach((x) => ctx.fillRect(0, ((x - 7) / 41) * h - 1, w, 2));
  ctx.fillStyle = labelColor(color);
  ctx.font = '700 54px Oxanium, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = '3px';
  ctx.fillText(label, w / 2, h / 2 + 3, w * 0.3);
  texture.update();
  texture.anisotropicFilteringLevel = 8;
  return texture;
}

/** Reflet du filament selon son aspect : [intensité, netteté]. */
const SHINE: Record<FilamentFinish | 'standard', readonly [number, number]> = {
  matte: [0, 1],
  standard: [0.12, 20],
  satin: [0.2, 14],
  glossy: [0.65, 70],
  silk: [0.45, 10],
  metallic: [0.7, 28],
  sparkle: [0.3, 40],
};

/** La scène n'a qu'une lumière venue du haut : sans cette part propre, l'avant de la bobine serait sombre. */
const OWN_LIGHT = 0.42;

function spoolMaterial(scene: BABYLON.Scene, shine: readonly [number, number], tint: BABYLON.Color3): BABYLON.StandardMaterial {
  const material = new BABYLON.StandardMaterial(SPOOL_MESH_PREFIX, scene);
  material.diffuseColor = tint;
  material.emissiveColor = tint.scale(OWN_LIGHT);
  material.specularColor = BABYLON.Color3.White().scale(shine[0]);
  material.specularPower = shine[1];
  material.backFaceCulling = false;
  return material;
}

export interface SpoolLook {
  id: string;
  color: string;
  finish: FilamentFinish | null;
  label: string;
}

/** Bobine de rayon 1 et de demi-largeur `half` ; la mettre à l'échelle avec `scaling`. */
export function buildSpoolMesh(scene: BABYLON.Scene, look: SpoolLook, half: number): BABYLON.Mesh {
  const body = new BABYLON.Mesh(`${SPOOL_MESH_PREFIX}-${look.id}`, scene);
  const inner = half * INNER;
  const hub: [Station, Station] = [
    [HOLE, half],
    [HOLE, -half],
  ];
  revolve([...flange(-half, -inner), ...flange(inner, half), hub]).applyToMesh(body);
  body.material = spoolMaterial(scene, [0.12, 24], BABYLON.Color3.FromHexString(FLANGE_COLOR));

  const filament = new BABYLON.Mesh(`${SPOOL_MESH_PREFIX}Filament-${look.id}`, scene);
  revolve([
    [
      [WOUND, -inner],
      [WOUND, inner],
    ],
  ]).applyToMesh(filament);
  const material = spoolMaterial(scene, SHINE[look.finish ?? 'standard'], BABYLON.Color3.White());
  material.diffuseTexture = paintFilament(scene, look.color, look.label);
  filament.material = material;
  filament.parent = body;
  [body, filament].forEach((mesh) => (mesh.isPickable = false));
  return body;
}
