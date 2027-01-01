// Refus « surface du modèle incohérente » (R-016) : le moteur rend des nombres (`diagnostic`), le texte est composé ici
// pour pouvoir être traduit. Rédaction validée par l'utilisateur (apex/ROADMAP.md, « Messages d'erreur de
// l'utilisateur ») ; même texte que `core/surface_message.py` du moteur.

/** Français : 0 et 1 prennent le singulier. */
const agree = (n: number, singular: string, plural: string) => (n >= 2 ? plural : singular);

/** Défauts possibles, du plus grave au moins grave : champ du diagnostic → texte accordé. */
const DEFECTS: readonly [field: string, text: (n: number) => string][] = [
  ['surface_holes', (n) => agree(n, 'un trou', 'des trous')],
  // Trois arêtes incohérentes = une seule face isolée à l'envers.
  ['surface_flipped_edges', (n) => (n <= 3 ? 'une face retournée' : 'des faces retournées')],
  ['self_intersections', (n) => agree(n, 'une auto-intersection', 'des auto-intersections')],
  [
    'surface_nonmanifold_edges',
    (n) => agree(n, 'une arête partagée par plus de deux faces', 'des arêtes partagées par plus de deux faces'),
  ],
  ['surface_duplicate_faces', (n) => agree(n, 'une face en double', 'des faces en double')],
];

const joinFr = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} et ${items.at(-1)}` : items.join(''));

/** Texte du refus, ou null si le diagnostic ne porte pas les nombres attendus (le message du moteur sert alors). */
export function surfaceDiagnosticMessage(diagnostic: unknown): string | null {
  if (typeof diagnostic !== 'object' || diagnostic === null) return null;
  const values = diagnostic as Record<string, unknown>;
  const points = values.ambiguous_points ?? values.sign_conflicts;
  const volume = values.volume_pct;
  if (typeof points !== 'number' || typeof volume !== 'number') return null;

  const found = DEFECTS.flatMap(([field, text]) => {
    const n = values[field];
    return typeof n === 'number' && n > 0 ? [text(n)] : [];
  });
  const list = joinFr(found.length > 0 ? found : ['un défaut de surface']);
  const count = `${String(points).replace(/\B(?=(\d{3})+$)/g, '\u202f')} ${agree(points, 'point incohérent', 'points incohérents')}`;
  return (
    `Erreur de tétraédralisation : la surface du modèle présente ${list}, au-delà du seuil de tolérance, pour un total de ` +
    `${count}, et un maillage volumique d'environ ${volume.toFixed(0)} % du volume calculé sur la surface. ` +
    'Lancez les procédures de réparation automatique du maillage triangulé et assurez-vous que le fichier est complet et fermé.'
  );
}
