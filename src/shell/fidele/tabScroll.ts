/** Défilement d'une rangée d'onglets à la molette (logique pure). */
export interface ScrollState {
  left: number;
  /** Position visée par le défilement en cours ; `null` : immobile. */
  target: number | null;
  max: number;
}

/** Nouvelle position visée : les crans rapides s'ajoutent à l'élan en cours, sans dépasser les bouts. */
export const wheelTarget = ({ left, target, max }: ScrollState, delta: number): number =>
  Math.min(max, Math.max(0, (target ?? left) + delta));
