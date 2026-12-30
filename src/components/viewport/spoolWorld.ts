// Ce que la bobine tombée peut toucher : les plateaux affichés, la boîte englobante des modèles et des autres bobines.
import * as BABYLON from 'babylonjs';
import { getPlates, slotOrigin } from '@/utils/plates';
import { PLATE_SIZE } from './plateDims';
import { plateView } from './plateSync';
import type { PlateTop, SpoolWorld } from './spoolBody';
import type { ViewportState } from './viewportState';

export function plateTops(st: ViewportState): PlateTop[] {
  const y = st.PLATE_SURFACE_Y;
  if (!st.flatPlate) return [{ x: 0, y, z: 0, halfW: st.RADIUS, halfD: st.RADIUS, round: true }];
  const top = (x: number, z: number, height: number): PlateTop => ({
    x,
    y: y + height,
    z,
    halfW: PLATE_SIZE.width / 2,
    halfD: PLATE_SIZE.depth / 2,
    round: false,
  });
  if (!plateView(st).field) return [top(0, 0, 0)];
  return getPlates().slots.map((slot) => {
    const { x, z } = slotOrigin(slot, PLATE_SIZE);
    return top(x, z, st.plateHeightOf(slot));
  });
}

type Box = SpoolWorld['boxes'][number];

function boxOf(mesh: BABYLON.AbstractMesh): Box {
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  return { min, max };
}

/** Les boîtes des modèles ne sont relues que quelques fois par seconde. */
const BOXES_EVERY_MS = 200;

/** Obstacles d'une bobine : tout sauf elle-même. */
export function createObstacles(st: ViewportState) {
  let models: Box[] = [];
  let read = -Infinity;
  return (self: BABYLON.AbstractMesh): Box[] => {
    const now = performance.now();
    if (now - read > BOXES_EVERY_MS) {
      read = now;
      models = [...st.modelsRef.current].filter((m) => !m.isDisposed() && m.isEnabled()).map(boxOf);
    }
    const spools = [...st.droppedSpools].filter((m) => m !== self && m.isEnabled());
    return [...models, ...spools.map(boxOf)];
  };
}

/** Empreinte des appuis, au demi-millimètre : elle change quand un plateau ou un modèle bouge sous une bobine posée. */
export function worldKey(world: SpoolWorld): string {
  const at = (...values: number[]) => values.map((v) => Math.round(v * 2)).join();
  return [
    ...world.tops.map((t) => at(t.x, t.y, t.z)),
    ...world.boxes.map(({ min, max }) => at(min.x, min.y, min.z, max.x, max.y, max.z)),
  ].join('/');
}
