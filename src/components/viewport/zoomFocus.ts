// Butée du zoom molette en perspective (demande de l'utilisateur, 2026-12-29) : la caméra ne peut pas dépasser son
// point visé, qui se retrouve souvent loin devant la surface regardée (après une orbite). Avant de zoomer, la visée est
// donc reportée à la profondeur de ce qui est sous le curseur : la butée est la surface, pas un point en l'air.
import * as BABYLON from 'babylonjs';
import type { ViewportState } from './viewportState';

/** Distance minimale (mm) à la surface visée : au-delà du plan de coupe proche de la caméra (1 mm). */
export const ZOOM_SURFACE_MIN_MM = 1.5;

/** Déplace la visée à la profondeur de `point` le long de l'axe de vue : ni la caméra ni l'image ne bougent. */
export function focusZoomOn(camera: BABYLON.ArcRotateCamera, point: BABYLON.Vector3): void {
  const forward = camera.target.subtract(camera.position).normalize();
  const depth = point.subtract(camera.position).dot(forward);
  if (!(depth > 0)) return;
  camera.target.copyFrom(camera.position.add(forward.scale(depth)));
  camera.radius = depth;
}

/** Plancher du rayon pendant un zoom sur une surface ; déjà plus près, on ne repousse pas la caméra. */
export function surfaceRadiusFloor(radius: number, lowerLimit: number): number {
  return Math.max(lowerLimit, Math.min(radius, ZOOM_SURFACE_MIN_MM));
}

/**
 * Point fixe du zoom : la surface sous le curseur ; à défaut, l'intersection du rayon souris avec le plan de travail
 * passant par la cible (horizontal hors Modélisation, plan de la grille en Modélisation) ; à défaut, la cible.
 */
export function findZoomAnchor(st: ViewportState, out: BABYLON.Vector3): void {
  const { camera, scene, gridNormal } = st;
  out.copyFrom(st.zoomPoint ?? camera.target);
  if (st.zoomPoint) return;
  const ray = scene.createPickingRay(scene.pointerX, scene.pointerY, BABYLON.Matrix.Identity(), camera);
  // Orthographique hors Modélisation : plan perpendiculaire à l'axe de vue, sans quoi une vue de côté (plan
  // horizontal rasant) ne pourrait plus viser le curseur.
  const flatNormal = st.orthoActive ? ray.direction : BABYLON.Vector3.Up();
  const planeN = st.modelingActive ? gridNormal : flatNormal;
  const denom = BABYLON.Vector3.Dot(ray.direction, planeN);
  if (Math.abs(denom) <= 1e-9) return;
  // En Modélisation le plan est celui de la grille : la cible peut s'en écarter après une orbite.
  const onPlane = st.modelingActive ? st.gridFrameOrigin : camera.target;
  const t = BABYLON.Vector3.Dot(onPlane.subtract(ray.origin), planeN) / denom;
  // Orthographique : l'origine du rayon est sur le plan proche (derrière la caméra) et il n'y a pas d'horizon, donc
  // ni borne de distance ni risque de projeter loin.
  if (t > 0 && (st.orthoActive || t <= camera.radius * st.ZOOM_MAX_ANCHOR_DISTANCE_RADII)) {
    ray.origin.addToRef(ray.direction.scale(t), out);
  }
}
