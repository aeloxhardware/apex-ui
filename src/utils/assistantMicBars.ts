/**
 * Petits traits de la voix de l'UTILISATEUR (niveau du micro envoyé par le service dans `mic.level`, ~20 fois par seconde).
 * Un seul niveau, pas un spectre : chaque barre le reprend avec sa propre oscillation, pour une forme vivante, bombée au
 * milieu. Montée rapide, retombée plus lente ; sans voix, les barres sont des points.
 */

export const BAR_COUNT = 42;

/** Niveau (RMS) sous lequel on considère le micro au silence, et niveau d'une voix forte. */
const FLOOR = 0.004;
const LOUD = 0.045; // une voix normale remplit déjà les barres (rendues plus sensibles, 2026-12-02)

const FRAME_MS = 1000 / 60;
const ATTACK = 0.4;
const RELEASE = 0.12;
const SETTLED = 0.004;

/** Niveau du micro (RMS brut) -> 0..1 : racine, pour que les voix douces se voient aussi. */
export function micLevelToUnit(level: number): number {
  const unit = (level - FLOOR) / (LOUD - FLOOR);
  return Math.sqrt(Math.min(1, Math.max(0, unit)));
}

/** Hauteur visée de chaque barre (0..1) pour un niveau (0..1) à l'instant `seconds`. */
export function micBarTargets(unit: number, seconds: number): number[] {
  const half = (BAR_COUNT - 1) / 2;
  return Array.from({ length: BAR_COUNT }, (_, bar) => {
    const bell = 1 - 0.45 * Math.pow(Math.abs(bar - half) / half, 2);
    const wobble = 0.55 + 0.45 * Math.abs(Math.sin(seconds * (5 + bar * 0.9) + bar * 1.7));
    return Math.min(1, unit * bell * wobble * 1.6);
  });
}

/** Un pas de lissage de `dtMs` millisecondes (indépendant de la cadence d'affichage). */
export function stepBars(current: readonly number[], target: readonly number[], dtMs: number): number[] {
  const frames = Math.max(0, dtMs) / FRAME_MS;
  return target.map((goal, i) => {
    const now = current[i] ?? 0;
    const rate = 1 - Math.pow(1 - (goal > now ? ATTACK : RELEASE), frames);
    const next = now + (goal - now) * rate;
    return next < SETTLED && goal === 0 ? 0 : next;
  });
}

/** Toutes les barres sont au repos : la boucle d'animation peut s'arrêter. */
export function barsSettled(bars: readonly number[]): boolean {
  return bars.every((v) => v === 0);
}
