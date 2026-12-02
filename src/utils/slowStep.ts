/** Message d'attente d'une étape de tranchage trop longue (logique pure, testée sans React). */

export type SlowStepLevel = 'slow' | 'stalled';

/** Au-delà de cette durée sur une seule étape, on explique que cela prend du temps. */
export const SLOW_STEP_MS = 10_000;
/** Sans aucun signe d'avancement du moteur pendant cette durée, il est jugé planté. */
export const STALLED_SILENCE_MS = 60_000;

export const SLOW_STEP_MESSAGE =
  'Cela prend un peu plus de temps que prévu. Nous résolvons les opérations mathématiques nécessaires au traitement de votre objet, mais nous avons détecté un avancement.';

export const STALLED_STEP_MESSAGE =
  "Cette étape prend beaucoup de temps et nous n'avons pas de réponse du système de calcul. Une divergence du solveur ou un plantage de l'algorithme a pu entraîner l'arrêt du traitement.";

/**
 * `stepElapsedMs` : temps écoulé depuis le début de l'étape ; `silenceMs` : temps écoulé depuis le dernier
 * avancement annoncé par le moteur (étape, sous-étape ou fraction).
 */
export function classifySlowStep(stepElapsedMs: number, silenceMs: number): SlowStepLevel | null {
  if (stepElapsedMs < SLOW_STEP_MS) return null;
  return silenceMs >= STALLED_SILENCE_MS ? 'stalled' : 'slow';
}

export function slowStepMessage(level: SlowStepLevel): string {
  return level === 'stalled' ? STALLED_STEP_MESSAGE : SLOW_STEP_MESSAGE;
}
