/**
 * Horloge d'une sphère qui accélère ou s'arrête PROGRESSIVEMENT : le temps de la sphère s'écoule à `factor` fois le temps réel,
 * et `factor` rejoint sa cible (1 en marche, 0 à l'arrêt) en douceur, indépendamment de la cadence d'affichage.
 * Calcul pur, testé ; utilisé par `RampedOrb`, qui le branche sur les sphères de `@yogesharc/thinking-orbs`.
 */
export class OrbClock {
  /** Temps de la sphère (ms), qui avance moins vite que le temps réel pendant l'accélération et le freinage. */
  time: number;
  /** Vitesse actuelle, de 0 (arrêtée) à 1 (pleine). */
  factor: number;
  private target = 0;

  /** @param start temps initial (ms) @param tauMs durée caractéristique de la rampe (~63 % du chemin) @param running en marche d'emblée */
  constructor(
    start: number,
    private readonly tauMs = 220,
    running = false,
  ) {
    this.time = start;
    this.factor = running ? 1 : 0;
    this.target = this.factor;
  }

  setRunning(running: boolean): void {
    this.target = running ? 1 : 0;
  }

  /** Vrai quand la sphère est complètement arrêtée (rien à redessiner). */
  get stopped(): boolean {
    return this.target === 0 && this.factor === 0;
  }

  /** Avance de `dtMs` de temps réel ; renvoie le nouveau temps de la sphère. */
  advance(dtMs: number): number {
    const dt = Math.max(0, dtMs);
    const gap = this.factor - this.target;
    const decay = Math.exp(-dt / this.tauMs);
    // Intégrale exacte de la vitesse sur l'intervalle : le résultat ne dépend pas de la cadence d'affichage.
    this.time += this.target * dt + gap * this.tauMs * (1 - decay);
    this.factor = this.target + gap * decay;
    if (this.target === 0 && this.factor < 0.01) this.factor = 0;
    if (this.target === 1 && this.factor > 0.995) this.factor = 1;
    return this.time;
  }
}
