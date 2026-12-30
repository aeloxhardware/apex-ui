import * as BABYLON from 'babylonjs';
import type { Point } from './plateGeometry';

/** Projette des points du monde vers les pixels de la vue 3D ; `null` derrière la caméra. */
export type Projector = (x: number, y: number, z: number) => Point | null;

export interface ProjectionFrame {
  /** Change dès que l'image d'un point fixe change. */
  key: string;
  project: Projector;
  width: number;
  height: number;
}

export function projectionFrame(scene: BABYLON.Scene): ProjectionFrame {
  const engine = scene.getEngine();
  const px = engine.getHardwareScalingLevel();
  const width = engine.getRenderWidth() * px;
  const height = engine.getRenderHeight() * px;
  const m = scene.getTransformMatrix().m;
  const at = (i: number) => m[i] ?? 0;
  const project: Projector = (x, y, z) => {
    const w = x * at(3) + y * at(7) + z * at(11) + at(15);
    if (w <= 1e-4) return null;
    const nx = (x * at(0) + y * at(4) + z * at(8) + at(12)) / w;
    const ny = (x * at(1) + y * at(5) + z * at(9) + at(13)) / w;
    return [((nx + 1) / 2) * width, ((1 - ny) / 2) * height];
  };
  const key = `${width}x${height} ${Array.from(m, (v) => v.toFixed(4)).join()}`;
  return { key, project, width, height };
}

/** Image de la vue et repère du plateau actif : ses coordonnées partent de son centre. */
export function plateFrame(scene: BABYLON.Scene): ProjectionFrame {
  const frame = projectionFrame(scene);
  const at = scene.getTransformNodeByName('flatPlateRoot')?.position;
  const [ox, oz] = [at?.x ?? 0, at?.z ?? 0];
  // Le nœud est à 0,1 mm au repos ; le reste est la levée en cours.
  const lift = (at?.y ?? 0.1) - 0.1;
  return { ...frame, key: `${frame.key} ${ox} ${oz} ${lift.toFixed(2)}`, project: (x, y, z) => frame.project(x + ox, y + lift, z + oz) };
}

/** Points liés au plateau quand il tourne de `angle` autour de la verticale (axe C, en Prévisualisation). */
export function turnedProjector(project: Projector, angle: number): Projector {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return (x, y, z) => project(x * c + z * s, y, z * c - x * s);
}

/** Tracé SVG d'une ligne ou d'un contour ; vide si un point est derrière la caméra. */
export function svgPath(points: readonly (Point | null)[], close = false): string {
  if (points.length === 0 || points.some((p) => p === null)) return '';
  return `M${points.map((p) => (p ? `${p[0].toFixed(1)} ${p[1].toFixed(1)}` : '')).join('L')}${close ? 'z' : ''}`;
}
