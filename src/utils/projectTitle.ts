/** Texte affiché pour le projet en cours et son texte de bas d'écran. */
export function projectTitle(path: string | null, dirty: boolean): { label: string; tooltip: string } {
  const name = path ?? 'Sans titre';
  const tooltip = path
    ? 'Fichier du projet en cours : Ctrl+S l’enregistre à cet emplacement.'
    : 'Projet sans fichier : Ctrl+S demande où l’enregistrer.';
  if (!dirty) return { label: name, tooltip };
  return { label: `${name} *`, tooltip: `${tooltip} L’astérisque signale des modifications non enregistrées.` };
}
