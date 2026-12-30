// Met la scène d'accord avec la liste des plateaux : plateau actif à sa place, autres autour, ombre, liste des modèles à
// découper. En Prévisualisation, Modélisation et avec le plateau de verre, un seul plateau, au centre (le G-code et les
// poignées d'édition sont dans ce repère).
import { askConfirm, deletionMessage, modelsOnPlate } from '@/utils/confirmDialog';
import type * as BABYLON from 'babylonjs';
import { ensurePlate, getPlates, removePlate, slotOrigin } from '@/utils/plates';
import { onApex } from '@/events/apexEvents';
import { PLATE_SIZE } from './plateDims';
import { activePlateModels, plateSlotOf } from './plateModels';
import { removeModels } from './viewportHistory';
import type { ViewportState } from './viewportState';

export interface PlateView {
  /** Centre du plateau actif tel qu'affiché. */
  origin: { x: number; z: number };
  /** Vrai quand les plateaux multiples sont montrés. */
  field: boolean;
}

export function plateView(st: ViewportState): PlateView {
  const field = st.flatPlate && !st.modelingActive && !st.gcodePreviewActive;
  return { field, origin: field ? slotOrigin(getPlates().active, PLATE_SIZE) : { x: 0, z: 0 } };
}

/** Rectangle qui contient tous les plateaux affichés, pour le cadrage d'origine. */
export function fieldBounds(st: ViewportState) {
  const { field } = plateView(st);
  const origins = field ? getPlates().slots.map((slot) => slotOrigin(slot, PLATE_SIZE)) : [{ x: 0, z: 0 }];
  const xs = origins.map((o) => o.x);
  const zs = origins.map((o) => o.z);
  const x = (Math.min(...xs) + Math.max(...xs)) / 2;
  const z = (Math.min(...zs) + Math.max(...zs)) / 2;
  const width = Math.max(...xs) - Math.min(...xs) + PLATE_SIZE.width;
  const depth = Math.max(...zs) - Math.min(...zs) + PLATE_SIZE.depth;
  // Haut du volume au-dessus de tout le champ : la cage reste dans le cadre quel que soit le plateau choisi.
  const cage: [number, number, number][] = field
    ? [-width / 2, width / 2].flatMap((dx) => [-depth / 2, depth / 2].map((dz): [number, number, number] => [dx, dz, PLATE_SIZE.height]))
    : [];
  return { x, z, width, depth, cage };
}

/** Un modèle arrivé sur un emplacement sans plateau (annulation après un retrait) le recrée. */
function adoptPlates(models: Iterable<BABYLON.AbstractMesh>) {
  for (const mesh of models) {
    const slot = mesh.isDisposed() ? null : plateSlotOf(mesh);
    if (slot !== null) ensurePlate(slot);
  }
}

async function removeActivePlate(st: ViewportState) {
  const { slots, active } = getPlates();
  if (slots.length === 1) return;
  const models = activePlateModels(st);
  const message = deletionMessage(`la plaque et ${modelsOnPlate(models.length, 'dessus')}`);
  if (models.length > 0 && !(await askConfirm({ title: 'Supprimer la plaque', message, confirmLabel: 'Supprimer' }))) return;
  if (models.length > 0) removeModels(st, models);
  removePlate(active);
}

/** `apply` est appelé quand ce qu'il faut montrer change. */
export function setupPlateSync(st: ViewportState, apply: (view: PlateView, plateSetChanged: boolean) => void) {
  const { scene, modelsRef } = st;
  let shown = '';
  let plateSet = '';
  let models = 0;
  const observer = scene.onBeforeRenderObservable.add(() => {
    if (modelsRef.current.size !== models) {
      models = modelsRef.current.size;
      if (getPlates().slots.length > 1) adoptPlates(modelsRef.current);
      st.onRequestSliceModels();
    }
    const view = plateView(st);
    const set = getPlates().slots.join();
    const key = `${set}/${getPlates().active}/${view.field}`;
    if (key === shown) return;
    const changed = shown !== '' && set !== plateSet;
    shown = key;
    plateSet = set;
    apply(view, changed);
    st.onRequestSliceModels();
  });
  const offRemove = onApex('apex-remove-plate', () => removeActivePlate(st));
  return () => {
    scene.onBeforeRenderObservable.remove(observer);
    offRemove();
  };
}
