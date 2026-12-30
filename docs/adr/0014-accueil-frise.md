# ADR 0014 : un seul Accueil pour les deux thèmes, « Frise »

Date : 2026-12-28. Statut : accepté (maquette choisie par l'utilisateur, `research/refonte-accueil/`, vue 4).

## Contexte

L'Accueil gardait l'aspect d'avant les thèmes : cartes en verre, bords et boutons à lui. En passant à la Préparation, on changeait
de logiciel.

## Décision

- **Un seul composant**, `shell/home/HomeSpace`, monté par chaque thème. Le thème lui donne la place à prendre (`ShellInsets`) et
  dit s'il se manie au doigt (`touch`, 44 px). Panneau de gauche, bande du bas et feuille de droite occupent les places de la
  Prévisualisation, à partir des mêmes mélanges SCSS (`fidele/_surfaces.scss`).
- **Choisi et coché sont deux états** : choisi = montré au centre, ambre ; coché = pour une action groupée, case et fond gris.
- **La grande image est dessinée à sa taille affichée**, densité comprise, dans un worker à part (`utils/projectImages.ts`), une à la
  fois (`StagePainter`). Pendant la rotation d'un modèle lourd, la finesse est divisée par deux puis rendue à l'arrêt.
- **« Merci à eux » se replie d'abord** quand le centre aurait moins de 560 px ; son titre et son bouton restent visibles.
- **Appui long = clic droit** (`useLongPress`), écrit ici : l'évènement du système n'arrive pas partout.

## Conséquences

L'ancien Accueil (`HomePanel`, `HomeProjects`, `CreditsPanel`…) est supprimé ; le thème retiré `precedente` montre le nouveau.
La logique (`homeModel`, `stagePainter`, `projectRenderer`) est testée sans React.
