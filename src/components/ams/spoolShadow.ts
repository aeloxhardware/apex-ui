// Ombre portée de la bobine de la fiche du filament, d'intensité `k` (0 = aucune, 1 = pleine) : la copie volante l'estompe ou la fait naître pendant son vol.
export const shadowFilter = (k: number): string =>
  `drop-shadow(0 ${18 * k}px ${22 * k}px rgba(0, 0, 0, ${0.75 * k})) drop-shadow(0 ${4 * k}px ${6 * k}px rgba(0, 0, 0, ${0.6 * k}))`;
export const SPOOL_SHADOW = shadowFilter(1);
