import { useEffect, useState } from 'react';
import { emitApex, onApex } from '@/events/apexEvents';
import { answerSliceOrder, type SliceHudWarning } from '@/utils/assistantSlice';
import { getSlicingMode, slicingAlgorithmName, triangleSafetyThreshold } from '@/utils/slicingMode';

/** Modèles du plateau et leur total de facettes (réponse synchrone de Viewport3D). */
export function readPlate(): { count: number; triangles: number } {
  let plate = { count: 0, triangles: 0 };
  const stop = onApex('apex-slice-models', (d) => {
    plate = { count: d.names.length, triangles: d.triangles ?? 0 };
  });
  emitApex('apex-request-slice-models');
  stop();
  return plate;
}

export const overThreshold = (triangles: number): boolean => triangles > triangleSafetyThreshold(getSlicingMode());

/**
 * L'Assistant demande la découpe (assistantSlice.ts) : même chemin que le bouton « Découper le plateau », mais
 * l'avertissement est le petit panneau posé à côté de lui (SliceHud), pas la grande fenêtre.
 */
export function useAssistantSlice(start: () => void) {
  const [warning, setWarning] = useState<{ count: number; triangles: number } | null>(null);

  useEffect(() => {
    const mode = getSlicingMode();
    const extra = { algorithm: slicingAlgorithmName(mode), threshold: triangleSafetyThreshold(mode) };
    emitApex('apex-assistant-slice-warning', warning && { ...warning, ...extra });
  }, [warning]);

  const slice = (): boolean => {
    const plate = readPlate();
    const asks = overThreshold(plate.triangles);
    // Accueil et Paramètres cachent le plateau et la progression : on revient à la Préparation.
    if (document.documentElement.dataset.apexSceneHidden === '1')
      emitApex('apex-assistant-space', { space: 'preparation', reply: () => {} });
    if (asks) setWarning(plate);
    else start();
    return asks;
  };

  useEffect(() =>
    onApex('apex-assistant-slice', ({ step, reply }) =>
      answerSliceOrder(
        step,
        {
          modelCount: () => readPlate().count,
          slice,
          isAsking: warning !== null,
          confirm: () => {
            setWarning(null);
            start();
          },
          cancel: () => setWarning(null),
        },
        reply,
      ),
    ),
  );

  return { dismissWarning: () => setWarning(null) };
}

/** L'avertissement à montrer dans la fenêtre de l'Assistant : seulement quand elle est ouverte. */
export function useSliceWarning(open: boolean): SliceHudWarning | null {
  const [warning, setWarning] = useState<SliceHudWarning | null>(null);
  useEffect(() => onApex('apex-assistant-slice-warning', setWarning), []);
  return open ? warning : null;
}
