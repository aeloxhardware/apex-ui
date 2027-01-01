// Les modèles d'un plateau, et le repère du plateau actif dans la scène.
import type * as BABYLON from 'babylonjs';
import { getPlates, onActivePlate, slotAt, slotOrigin } from '@/utils/plates';
import { PLATE_SIZE } from './plateDims';
import type { ViewportState } from './viewportState';

/** Centre du modèle vu de dessus, parties comprises. */
function footprintCenter(mesh: BABYLON.AbstractMesh): { x: number; z: number } {
  mesh.computeWorldMatrix(true);
  const { min, max } = mesh.getHierarchyBoundingVectors(true);
  return { x: (min.x + max.x) / 2, z: (min.z + max.z) / 2 };
}

/** Emplacement du plateau sur lequel le modèle est posé ; `null` hors de tout plateau. */
export function plateSlotOf(mesh: BABYLON.AbstractMesh): number | null {
  const { x, z } = footprintCenter(mesh);
  return slotAt(x, z, PLATE_SIZE);
}

/** Centre du plateau actif : ce que le moteur et le G-code appellent (0, 0). */
export const activeOrigin = () => slotOrigin(getPlates().active, PLATE_SIZE);

/** Faux : le modèle reste sur le plateau mais n'est pas tranché (« Imprimable » décoché). */
export const isPrintable = (mesh: BABYLON.AbstractMesh): boolean =>
  (mesh.metadata as { apexPrintable?: boolean } | null)?.apexPrintable !== false;

/** Modèles à trancher : ceux du plateau actif, sauf les non imprimables. */
export const printableModels = (st: ViewportState) => activePlateModels(st).filter(isPrintable);

export function activePlateModels(st: ViewportState): BABYLON.AbstractMesh[] {
  return Array.from(st.modelsRef.current).filter((mesh) => {
    if (mesh.isDisposed()) return false;
    if (getPlates().slots.length === 1) return true;
    const { x, z } = footprintCenter(mesh);
    return onActivePlate(getPlates(), x, z, PLATE_SIZE);
  });
}
