// Vue du tranchage pour le petit panneau de progression : état de chaque étape et pourcentage affiché. Logique pure,
// testée sans React ; tout vient de ce que le moteur a annoncé (jamais de minuterie, cf. sliceController).
import type { SliceState } from '@/utils/sliceController';

export type StepStatus = 'done' | 'running' | 'pending' | 'error';

export function sliceStepStatuses(slice: Pick<SliceState, 'phase' | 'steps' | 'stepIndex'>): StepStatus[] {
  const done = slice.phase === 'done';
  return slice.steps.map((_, index) => {
    if (done || index < slice.stepIndex) return 'done';
    if (index === slice.stepIndex && slice.phase === 'running') return 'running';
    // L'étape en cours au moment de l'échec (pas celle d'une annulation volontaire).
    if (index === slice.stepIndex && slice.phase === 'failed') return 'error';
    return 'pending';
  });
}

/** Avancement de l'étape en cours, en pourcentage entier (0 à 100), tel que rapporté par le moteur. */
export function stepPercent(fraction: number): number {
  return Math.round(Math.min(1, Math.max(0, fraction)) * 100);
}

/** Nom d'opération tel qu'affiché dans le panneau : terminé par un point (sans le doubler). */
export function stepTitle(label: string): string {
  const trimmed = label.trimEnd();
  return /[.!?…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** Texte et pourcentage du panneau : message d'échec, ou nom de l'étape en cours et son avancement. */
export function panelText(slice: Pick<SliceState, 'phase' | 'steps' | 'stepIndex' | 'fraction' | 'message'>): {
  label: string;
  percent: number;
} {
  if (slice.phase === 'failed' || slice.phase === 'cancelled') return { label: slice.message ?? '', percent: 0 };
  const current = slice.steps[Math.min(slice.stepIndex, slice.steps.length - 1)];
  return {
    label: stepTitle(current?.label ?? 'Démarrage du moteur…'),
    percent: slice.phase === 'done' ? 100 : stepPercent(slice.fraction),
  };
}

/** Somme des sous-étapes de l'étape en cours : sa variation prouve que le moteur travaille encore. */
export function substepSum(slice: Pick<SliceState, 'steps' | 'stepIndex' | 'substeps'>): number {
  const slug = slice.steps[slice.stepIndex]?.slug ?? '';
  return Object.values(slice.substeps[slug] ?? {}).reduce((a, b) => a + b, 0);
}

const MARK_STATE: Record<StepStatus, string> = { done: 'Complétée', running: 'En cours', pending: 'À venir', error: 'En erreur' };

/** Texte de la barre du bas au survol d'une marque : nom de l'étape et son état. La première étape à venir après
 *  celle en cours est « Prochaine dans la liste ». */
export function stepMarkTooltip(label: string, statuses: StepStatus[], index: number): string {
  const status = statuses[index] ?? 'pending';
  const next = status === 'pending' && statuses[index - 1] === 'running';
  return `${label.trimEnd()} : ${next ? 'Prochaine dans la liste' : MARK_STATE[status]}.`;
}
