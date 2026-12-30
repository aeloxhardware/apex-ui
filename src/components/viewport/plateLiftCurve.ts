/** Écart de hauteur entre le plateau actif, soulevé, et les autres (mm). */
export const LIFT_MM = 16;
export const LIFT_MS = 480;

const IMPACT = 0.7; // part de la durée où le plateau qui retombe touche le bas
const BOUNCE = 0.09; // hauteur du rebond, en part de la chute

/** Montée : départ franc, léger dépassement puis mise en place. */
function rise(t: number): number {
  const k = t - 1;
  return 1 + 2.2 * k ** 3 + 1.2 * k ** 2;
}

/** Chute : accélère jusqu'en bas, puis un petit rebond. */
function fall(t: number): number {
  if (t < IMPACT) return (t / IMPACT) ** 2;
  const k = (t - IMPACT) / (1 - IMPACT);
  return 1 - BOUNCE * 4 * k * (1 - k);
}

/** Hauteur d'un plateau à l'instant normalisé `t`, entre son départ `from` et son arrivée `to`. */
export function liftHeight(from: number, to: number, t: number): number {
  if (t >= 1 || from === to) return to;
  const k = Math.max(0, t);
  return from + (to - from) * (to > from ? rise(k) : fall(k));
}
