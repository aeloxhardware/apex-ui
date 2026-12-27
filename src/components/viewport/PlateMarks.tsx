import React, { useEffect, useRef } from 'react';
import type * as BABYLON from 'babylonjs';
import { PLATE_SIZE } from './plateDims';
import { CORNER_AXES } from './viewportFlatPlate';
import { plateFrame, projectionFrame, svgPath, turnedProjector, type Projector } from './plateProjection';
import styles from './PlateLayer.module.scss';

interface PlateMarksProps {
  sceneRef: React.RefObject<BABYLON.Scene | null>;
  selectedMeshesRef: React.RefObject<Set<BABYLON.AbstractMesh>>;
  plateY: number;
  hidden: boolean;
}

interface Bounds {
  min: BABYLON.Vector3;
  max: BABYLON.Vector3;
}

const BRACKET_MM = 9;

/** Boîte qui entoure toute la sélection ; `null` sans modèle visible choisi. */
function selectionBounds(meshes: Iterable<BABYLON.AbstractMesh>): Bounds | null {
  let bounds: Bounds | null = null;
  for (const mesh of meshes) {
    if (mesh.isDisposed() || !mesh.isEnabled()) continue;
    const { min, max } = mesh.getHierarchyBoundingVectors(true);
    bounds = bounds ? { min: min.minimizeInPlace(bounds.min), max: max.maximizeInPlace(bounds.max) } : { min, max };
  }
  return bounds;
}

/** Équerres aux huit coins de la boîte. */
function bracketsPath({ min, max }: Bounds, project: Projector): string {
  const reach = (from: number, to: number) => from + Math.sign(to - from) * Math.min(BRACKET_MM, Math.abs(to - from) / 2);
  const parts: string[] = [];
  for (const [x, ox] of [
    [min.x, max.x],
    [max.x, min.x],
  ] as const)
    for (const [y, oy] of [
      [min.y, max.y],
      [max.y, min.y],
    ] as const)
      for (const [z, oz] of [
        [min.z, max.z],
        [max.z, min.z],
      ] as const) {
        const corner = project(x, y, z);
        parts.push(svgPath([project(reach(x, ox), y, z), corner, project(x, y, reach(z, oz))]));
        parts.push(svgPath([corner, project(x, reach(y, oy), z)]));
      }
  return parts.join('');
}

const AXES = [
  { name: 'X', className: styles.axisX, dx: -6, dy: -8 },
  { name: 'Y', className: styles.axisY, dx: 3, dy: -8 },
  { name: 'Z', className: styles.axisZ, dx: -1, dy: -10 },
];

function placeAxes(root: SVGSVGElement, project: Projector, plateY: number) {
  const x = -PLATE_SIZE.width / 2;
  const z = -PLATE_SIZE.depth / 2;
  const ends = [project(x + CORNER_AXES.x, plateY, z), project(x, plateY, z + CORNER_AXES.y), project(x, plateY + CORNER_AXES.z, z)];
  root.querySelectorAll<SVGTextElement>('text').forEach((node, i) => {
    const end = ends[i];
    const axis = AXES[i];
    node.style.display = end ? '' : 'none';
    if (end && axis) node.setAttribute('transform', `translate(${(end[0] + axis.dx).toFixed(1)} ${(end[1] + axis.dy).toFixed(1)})`);
  });
  const origin = project(x, plateY, z);
  const dot = root.querySelector('circle');
  if (dot && origin) dot.setAttribute('transform', `translate(${origin[0].toFixed(1)} ${origin[1].toFixed(1)})`);
}

/** Par-dessus la vue 3D : lettres et origine des axes, équerres de la sélection. Ne prend jamais la souris. */
export const PlateMarks: React.FC<PlateMarksProps> = ({ sceneRef, selectedMeshesRef, plateY, hidden }) => {
  const rootRef = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || hidden) return undefined;
    let lastView = '';
    let lastPath = '';
    const observer = scene.onAfterRenderObservable.add(() => {
      const root = rootRef.current;
      if (!root) return;
      const { project } = projectionFrame(scene);
      const angle = scene.getTransformNodeByName('originAxesRoot')?.rotation.y ?? 0;
      const onPlate = plateFrame(scene);
      const view = `${onPlate.key} ${angle.toFixed(4)}`;
      if (view !== lastView) {
        lastView = view;
        placeAxes(root, turnedProjector(onPlate.project, angle), plateY);
      }
      const bounds = selectionBounds(selectedMeshesRef.current);
      const path = bounds ? bracketsPath(bounds, project) : '';
      if (path !== lastPath) root.querySelector('path')?.setAttribute('d', path);
      lastPath = path;
    });
    return () => {
      scene.onAfterRenderObservable.remove(observer);
    };
  }, [sceneRef, selectedMeshesRef, plateY, hidden]);
  if (hidden) return null;
  return (
    <svg ref={rootRef} className={styles.marks} aria-hidden="true">
      <circle r={3.4} fill="#fff" />
      {AXES.map((axis) => (
        <text key={axis.name} textAnchor="middle" className={axis.className}>
          {axis.name}
        </text>
      ))}
      <path className={styles.brackets} />
    </svg>
  );
};
