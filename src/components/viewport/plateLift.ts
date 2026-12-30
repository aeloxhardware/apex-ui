// Le plateau actif est à sa hauteur réelle ; les autres sont dessinés plus bas. Au changement, l'ancien retombe et le
// nouveau se soulève. Les modèles des plateaux baissés ne sont déplacés que le temps du dessin : historique, découpe et
// outils lisent toujours leurs vraies positions.
import type * as BABYLON from 'babylonjs';
import { getPlates } from '@/utils/plates';
import { LIFT_MM, LIFT_MS, liftHeight } from './plateLiftCurve';
import { plateSlotOf } from './plateModels';
import type { ViewportState } from './viewportState';

/** Hauteurs des plateaux (0 = actif, au repos) et leur mouvement en cours. */
function createHeights() {
  let from = new Map<number, number>();
  let now = new Map<number, number>();
  let start = 0;
  const target = (slot: number) => (slot === getPlates().active ? 0 : -LIFT_MM);
  /** Nouveau choix ou nouvelle liste : chaque plateau repart d'où il est. Au premier affichage, il est déjà en place. */
  const retarget = (field: boolean) => {
    const shown = now.size > 0;
    const slots = field ? getPlates().slots : [];
    from = new Map(slots.map((slot) => [slot, now.get(slot) ?? (shown ? -LIFT_MM : target(slot))]));
    now = new Map(from);
    start = performance.now();
  };
  const advance = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = still ? 1 : (performance.now() - start) / LIFT_MS;
    from.forEach((height, slot) => now.set(slot, liftHeight(height, target(slot), t)));
  };
  return { retarget, advance, of: (slot: number) => now.get(slot) ?? 0 };
}

/** Baisse les modèles avec leur plateau avant le dessin, les remet après. */
function createModelOffsets(st: ViewportState) {
  const slots = new WeakMap<BABYLON.AbstractMesh, { at: string; slot: number | null }>();
  let moved: { mesh: BABYLON.AbstractMesh; real: number; drawn: number }[] = [];
  const slotOf = (mesh: BABYLON.AbstractMesh) => {
    const at = `${mesh.position.x} ${mesh.position.z}`;
    let known = slots.get(mesh);
    if (known?.at !== at) slots.set(mesh, (known = { at, slot: plateSlotOf(mesh) }));
    return known.slot;
  };
  const apply = (heightOf: (slot: number) => number) => {
    if (getPlates().slots.length === 1) return;
    st.modelsRef.current.forEach((mesh) => {
      if (mesh.isDisposed()) return;
      const slot = slotOf(mesh);
      const height = slot === null ? 0 : heightOf(slot);
      if (height === 0) return;
      const real = mesh.position.y;
      mesh.position.y = real + height;
      moved.push({ mesh, real, drawn: mesh.position.y });
    });
  };
  const restore = () => {
    // Une position réécrite pendant l'image (chute d'une primitive) n'est pas écrasée.
    moved.forEach(({ mesh, real, drawn }) => {
      if (mesh.position.y === drawn) mesh.position.y = real;
    });
    moved = [];
  };
  return { apply, restore };
}

/** À créer après `setupPlateSync` : les hauteurs s'appliquent aux plateaux qu'il vient de reconstruire. */
export function createPlateLift(st: ViewportState, place: (heightOf: (slot: number) => number) => void) {
  const { scene } = st;
  const heights = createHeights();
  const models = createModelOffsets(st);
  st.plateHeightOf = heights.of;
  const before = scene.onBeforeRenderObservable.add(() => {
    heights.advance();
    place(heights.of);
    models.apply(heights.of);
  });
  const after = scene.onAfterRenderObservable.add(models.restore, undefined, true);
  return {
    retarget: heights.retarget,
    dispose: () => {
      models.restore();
      scene.onBeforeRenderObservable.remove(before);
      scene.onAfterRenderObservable.remove(after);
    },
  };
}
