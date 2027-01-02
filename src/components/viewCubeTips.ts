// Textes du gizmo d'axes et de ses boutons, communs à tous les thèmes.
export const ORBIT_TIP = {
  content: 'Vue orbitale',
  description:
    "Affiche trois cercles : cliquez-en un pour choisir l'axe, puis l'une des deux flèches de rotation qui apparaissent pour choisir le sens ; la caméra orbite alors automatiquement autour de cet axe, à partir de la vue actuelle, jusqu'à votre prochaine interaction.",
};
export const HOME_VIEW_TIP = { content: 'Accueil', description: "Revient à la vue d'accueil, en diagonale le long de +X +Y +Z." };
export const EDGES_TIP = {
  content: 'Arêtes du modèle en noir',
  description:
    "Souligne d'un trait noir les arêtes des modèles, là où deux faces forment un angle de plus de 25°. Les triangles d'une surface plane ou arrondie ne sont pas dessinés. Simple affichage : le tranchage ne change pas.",
};
/** Pourquoi le bouton des arêtes est éteint en Prévisualisation. */
export const EDGES_OFF = 'Sans effet en Prévisualisation, qui montre le G-code et non les modèles.';
export const GIZMO_TIP = {
  content: "Gizmo d'axes",
  description: 'Cliquez sur un point pour orienter la caméra 3D le long de cet axe.',
};
