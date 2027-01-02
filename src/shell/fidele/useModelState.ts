import { useEffect, useState } from 'react';
import { emitApex, onApex } from '@/events/apexEvents';
import { followAlignedViews } from '@/utils/autoPerspective';
import { useViewModes } from '@/utils/viewModes';
import type { ModelState } from './commands';

/** Modèles exclus du tranchage, tenus à jour par la vue 3D. */
export function useUnprintable(): readonly string[] {
  const [names, setNames] = useState<readonly string[]>([]);
  useEffect(() => {
    const off = onApex('apex-unprintable-models', (list) => setNames(list.names));
    emitApex('apex-request-slice-models');
    return off;
  }, []);
  return names;
}

/** Ce que les commandes d'objet et d'affichage doivent savoir de la vue 3D. */
export function useModelState(): ModelState {
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [layingFace, setLayingFace] = useState(false);
  const [instanced, setInstanced] = useState<readonly string[]>([]);
  const viewModes = useViewModes();
  useEffect(() => {
    const offs = [
      onApex('apex-mesh-selected', ({ name, names }) => setSelected(names ?? (name ? [name] : []))),
      onApex('apex-lay-face-mode', ({ active }) => setLayingFace(active)),
      onApex('apex-instanced-models', ({ names }) => setInstanced(names)),
    ];
    return () => offs.forEach((off) => off());
  }, []);
  const autoPerspective = viewModes.has('autoPerspective');
  useEffect(() => (autoPerspective ? followAlignedViews() : undefined), [autoPerspective]);
  return { selected, unprintable: useUnprintable(), layingFace, instanced, viewModes };
}
