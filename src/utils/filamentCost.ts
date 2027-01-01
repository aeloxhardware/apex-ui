// Prix de la matière d'un G-code : masse extrudée × prix au kilo de la fiche du filament (champ `filament_cost` d'OrcaSlicer).

export const massOf = (stats: Record<string, { massG: number }>) => Object.values(stats).reduce((sum, stat) => sum + stat.massG, 0);

/** `null` : la fiche du filament ne donne pas de prix, ou le fichier ne dit pas la matière extrudée. */
export function filamentCost(massG: number, pricePerKg: number | null | undefined): number | null {
  if (!pricePerKg || pricePerKg <= 0 || massG <= 0) return null;
  return (massG / 1000) * pricePerKg;
}

/** Sans monnaie : les fiches d'OrcaSlicer donnent un nombre sans dire laquelle. */
export const formatCost = (cost: number) => cost.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
