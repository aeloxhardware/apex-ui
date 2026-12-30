# ADR 0010 : jeu de curseurs d'Apex

Date : 2026-12-28. Statut : accepté (décision de l'utilisateur).

## Contexte

L'orbite avait besoin d'un curseur à elle. Parmi dix prototypes (`research/curseur-orbite/`), l'utilisateur a choisi « Le petit
plateau », avec deux cadrans, puis a demandé que la flèche du prototype « La crosse » devienne le curseur par défaut et qu'un jeu
assorti soit créé.

## Décision

- **Un seul jeu**, dessiné dans `scripts/cursors/apexCursors.mjs` : facettes claires (`#f4f6fa`) cernées de sombre (`#14171d`),
  pans coupés, bouts coupés net, grille de 32 px. Quatorze dessins : flèche, main, main ouverte, main fermée, texte, pointage,
  déplacement, indisponible, quatre redimensionnements, deux séparations (colonnes, lignes : `col-resize`, `row-resize`).
- **Dessiné pour 32 px, pas pour un agrandissement** (retours de l'utilisateur, 2026-12-28) : on juge un dessin à sa taille
  réelle. Lignes droites posées sur les pixels, aucun trait par-dessus le clair.
- **Les mains suivent les proportions de celles du système**, à la demande de l'utilisateur : une seule main, quatre doigts de
  2 px écartés d'un pixel, dans trois positions. Dessin propre à Apex, aucun fichier du système repris.
- **Le code ne change pas** : on écrit toujours `cursor: pointer`. Un module PostCSS (`postcssApexCursors.mjs`) remplace chaque
  mot-clé par le dessin à la construction. Les styles en ligne (`canvas.style.cursor = 'grab'`) sont couverts par des sélecteurs
  d'attribut. Le curseur du système reste en secours.
- **Le curseur d'orbite est vivant**, donc dessiné à part (`viewport/orbitCursorArt.ts`, posé par `orbitOverlay.ts`). Il suit les
  angles de la caméra : couronne graduée pour le tour (0° = vue de face), rapporteur pour l'inclinaison (90° = vue de dessus).
  Il n'apparaît qu'après 3 px de glissement : un simple clic droit ouvre toujours le menu.
- **Glisser la vue** (bouton du milieu) montre « Déplacer » (`viewport/panCursor.ts`). Deux autres curseurs 3D ont été écartés
  par l'utilisateur (2026-12-28) : tourner une pièce, choisir une face.

## Conséquences

- Un nouveau mot-clé `cursor` demande un dessin : `apexCursors.test.mjs` échoue sinon.
- Le curseur d'orbite suit la souris au rythme de l'image, pas du système : si la vue ralentit, il ralentit avec elle.
- L'écran de démarrage (`electron/`) est une page séparée et garde le curseur du système.
