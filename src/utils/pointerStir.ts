/** La souris qui remue l'air : sa place et sa vitesse adoucie, pour la fumée de l'Assistant et celle des explosions. En px et en secondes. */
export interface Stir {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** Temps que met l'air à prendre la vitesse de la souris, puis à se calmer (s). */
const SETTLE_S = 0.09;
/** Un geste brusque ne souffle pas plus fort que cela (px/s). */
const GUST = 1600;

/** L'air remué, `dt` secondes plus tard, quand la souris est en `to`. */
export function stepStir(from: Stir, to: { x: number; y: number }, dt: number): Stir {
  if (dt <= 0) return from;
  const [vx, vy] = [(to.x - from.x) / dt, (to.y - from.y) / dt];
  const cap = Math.min(1, GUST / (Math.hypot(vx, vy) || 1));
  const keep = Math.exp(-dt / SETTLE_S);
  return { ...{ x: to.x, y: to.y }, vx: vx * cap + (from.vx - vx * cap) * keep, vy: vy * cap + (from.vy - vy * cap) * keep };
}

/** Suit la souris ; `step` rend l'air qu'elle remue, `null` tant qu'elle n'a pas bougé ou qu'elle a quitté la fenêtre. */
export function trackStir() {
  let at: { x: number; y: number } | null = null;
  let stir: Stir | null = null;
  const onMove = (e: PointerEvent) => (at = { x: e.clientX, y: e.clientY });
  const onLeave = (e: PointerEvent) => {
    if (e.relatedTarget === null) at = stir = null;
  };
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerout', onLeave, true);
  return {
    step: (dt: number): Stir | null => {
      stir = at && stepStir(stir ?? { ...at, vx: 0, vy: 0 }, at, dt);
      return stir;
    },
    stop: () => {
      window.removeEventListener('pointermove', onMove, true);
      window.removeEventListener('pointerout', onLeave, true);
    },
  };
}
