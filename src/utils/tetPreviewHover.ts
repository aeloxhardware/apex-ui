// Textes du survol du maillage tétraédrique animé pendant le tranchage (viewport/viewportPointer.ts) : infobulle de la
// souris et bandeau du bas (formulation de l'utilisateur, 2026-12-02). Logique pure, testée.

/** Ce que le moteur a dit du maillage animé (ligne `tet_mesh` de slice_cli.py). */
export interface TetPreviewInfo {
  /** Nombre réel de tétraèdres (l'animation n'en montre qu'un échantillon). */
  total: number;
  /** Durée mesurée de la tétraédralisation (s), null si le moteur ne l'a pas donnée. */
  seconds: number | null;
  /** Mailleur employé (« tetgen », « tetranet »), null si inconnu. */
  mesher: string | null;
}

export const TET_PREVIEW_TITLE = 'Maillage tétraédrique';

/** Le mailleur nommé tel qu'il a réellement servi : jamais « TetraNet » quand le moteur a employé TetGen. */
function mesherLabel(mesher: string | null): string {
  if (mesher === 'tetranet') return 'le mailleur-tétraédraliseur Aelox Hardware TetraNet';
  if (mesher === 'tetgen') return 'le mailleur-tétraédraliseur TetGen';
  return 'le mailleur-tétraédraliseur du moteur';
}

const seconds = (s: number) => `${s.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} s`;

/** Texte du bandeau du bas. */
export function tetPreviewBottomText(info: TetPreviewInfo): string {
  const duration = info.seconds === null ? '' : ` en ${seconds(info.seconds)}`;
  return `Toile de tétraèdre générée${duration} par ${mesherLabel(info.mesher)}.`;
}
