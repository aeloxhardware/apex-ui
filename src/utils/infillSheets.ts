import { LINE_SHEETS } from './infillGuideSheets';
import { CURVE_SHEETS } from './infillGuideSheetsCurves';
import type { InfillSheet } from './infillGuide';

/** Fiche de chaque motif proposé, par clé. */
const SHEETS: Record<string, InfillSheet> = { ...LINE_SHEETS, ...CURVE_SHEETS };

export const infillSheet = (key: string): InfillSheet | undefined => SHEETS[key];

/** Texte du bandeau du bas : le dessin du motif, puis son usage. */
export function infillHelp(key: string): string {
  const found = infillSheet(key);
  return found ? `Motif : ${found.motif} Usage : ${found.usage} Clic droit pour la fiche complète.` : '';
}

/** Titre, précision et texte de bas d'écran du menu des motifs, pour les panneaux qui l'ouvrent. */
export const INFILL_MENU = {
  hint: 'clic droit sur un motif pour en savoir plus',
  help: 'Motif de remplissage : le dessin de l’intérieur de la pièce. Clic sur une tuile pour l’utiliser, clic droit pour ouvrir sa fiche (vues, usage, cas d’emploi).',
};
