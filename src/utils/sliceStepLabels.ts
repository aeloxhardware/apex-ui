// Libellés affichés des étapes du moteur (fenêtre de tranchage). Les étapes (identifiants et ordre) viennent de
// `main.py steps` (contrat C3) ; leur libellé est celui du moteur, sans accents (journal) : l'interface affiche
// le sien, en français correct, et retombe sur celui du moteur pour un identifiant inconnu.
const STEP_LABELS: Record<string, string> = {
  // Aujourd'hui une seule étape couvre l'import et la tétraédralisation ; dès que le moteur les sépare
  // (demande R-022), les deux libellés ci-dessous sont déjà prêts.
  ingest: 'Import et tétraédralisation du maillage triangulé',
  import: 'Import',
  tetrahedralization: 'Tétraédralisation du maillage triangulé',
  overhang: 'Recherche des surplombs de l’objet',
  segmentation: 'Division de l’objet en régions',
  field: 'Calcul du champ de couches',
  layers: 'Extraction des couches courbes',
  // Element Aeolis (R-026) : six étapes, aucune de celles d'Element Ardor hors import, parois, collision et écriture.
  heightfield: 'Analyse de la forme de l’objet',
  layer_surfaces: 'Construction des surfaces des couches',
  toolpath2d: 'Génération des parois et du remplissage de l’objet',
  scheduling: 'Ordonnancement',
  machine_toolpath: 'Génération des données de parcours d’outil',
  collision: 'Recherche des collisions avec la tête d’impression',
  adjustment: 'Correction des collisions trouvées',
  export: 'Écriture du fichier G-code',
};

/** Sous-étapes que le moteur annonce pour une étape (événements `substep`), dans l'ordre d'affichage. Seul TetraNet en
 *  publie : avec TetGen l'étape n'a pas de sous-barres (le moteur n'en rapporte aucune, rien n'est inventé). */
export const STEP_SUBSTEPS: Record<string, { slug: string; label: string }[]> = {
  tetrahedralization: [
    { slug: 'prepare', label: 'Préparation de la tétraédralisation' },
    { slug: 'tetrahedralize', label: 'Tétraédralisation' },
    { slug: 'verify', label: 'Vérification' },
  ],
};

/** Titre du panneau quand le tranchage échoue pendant une étape : un message par étape, avec son article. */
const STEP_FAILURES: Record<string, string> = {
  ingest: 'Échec de l’import et de la tétraédralisation du maillage triangulé.',
  import: 'Échec de l’import.',
  tetrahedralization: 'Échec de la tétraédralisation du maillage triangulé.',
  overhang: 'Échec de la recherche des surplombs de l’objet.',
  segmentation: 'Échec de la division de l’objet en régions.',
  field: 'Échec du calcul du champ de couches.',
  layers: 'Échec de l’extraction des couches courbes.',
  heightfield: 'Échec de l’analyse de la forme de l’objet.',
  layer_surfaces: 'Échec de la construction des surfaces des couches.',
  toolpath2d: 'Échec de la génération des parois et du remplissage de l’objet.',
  scheduling: 'Échec de l’ordonnancement.',
  machine_toolpath: 'Échec de la génération des données de parcours d’outil.',
  collision: 'Échec de la recherche des collisions avec la tête d’impression.',
  adjustment: 'Échec de la correction des collisions.',
  export: 'Échec de l’écriture du fichier G-code.',
};

/** Échec avant que le moteur ait annoncé une étape (export du plateau, lancement du moteur…). */
export const START_FAILURE = 'Échec du démarrage du tranchage.';

export function stepFailureTitle(slug: string, label: string): string {
  return STEP_FAILURES[slug] ?? `Échec de l’étape « ${label} ».`;
}

export function stepLabel(slug: string, engineLabel: string): string {
  return STEP_LABELS[slug] ?? engineLabel;
}
