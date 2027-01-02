// Fiches des motifs de remplissage : tooltip de bas d'écran et fiche du clic droit (`InfillGuideDialog`).
// Motifs du moteur : faits tirés de `pipeline/step6_toolpath2d.py` (apex-engine). Les autres : documentation des motifs
// d'OrcaSlicer (https://github.com/OrcaSlicer/OrcaSlicer/wiki/strength_settings_patterns), reformulée ; quand elle ne dit
// rien d'un motif, la fiche le signale. Aucun chiffre n'est mesuré par Apex.

export interface InfillSheet {
  /** Dessin d'une couche. */
  motif: string;
  /** Emploi, en une phrase courte (bandeau du bas). */
  usage: string;
  /** Ce qui change d'une couche à la suivante. */
  couches: string;
  /** Dans quels cas le choisir. */
  quand: string;
  /** Points forts. */
  atouts: string;
  /** Limites. */
  limites: string;
  /** Le moteur le réalise : les faits viennent de son code. */
  moteur?: true;
  /** La documentation consultée ne décrit pas ce motif : fiche déduite de son dessin. */
  deduit?: true;
}

/** Fiche : motif, usage, couches, quand, atouts, limites. */
export const sheet = (
  ...[motif, usage, couches, quand, atouts, limites]: [string, string, string, string, string, string]
): InfillSheet => ({ motif, usage, couches, quand, atouts, limites });

export const engine = (base: InfillSheet): InfillSheet => ({ ...base, moteur: true });
export const deduced = (base: InfillSheet): InfillSheet => ({ ...base, deduit: true });
