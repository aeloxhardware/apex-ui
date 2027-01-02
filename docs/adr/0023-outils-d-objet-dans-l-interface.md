# ADR 0023 : outils d'objet de Préparation calculés dans l'interface

Date : 2027-01-01. Statut : accepté (demande de l'utilisateur : rendre utilisables les icônes de la barre d'outils ; suite de l'ADR 0021).

## Décision

- **Neuf outils de plus, sans le moteur** : ajouter et retirer une instance, opérations booléennes, simplifier, mesurer, assembler, texte,
  dessin SVG et image en relief.
- **Volumes : Manifold** (`manifold-3d` 4.0.0, Apache-2.0, `utils/solids.ts`), chargé à la première utilisation. Son WebAssembly est
  inclus dans le programme, car l'application installée est ouverte par `file://`. Un maillage ouvert est refusé, avec la raison.
- **Simplifier** : repli d'arêtes de Garland et Heckbert (`utils/simplifyMesh.ts`), dans un worker. Il s'arrête avant d'écarter la forme de
  plus de 0,2 mm, même si la part demandée n'est pas atteinte.
- **Reliefs** : texte et SVG passent par les pixels d'un canevas puis un tracé de contours ; une image donne des hauteurs (128 points au
  plus par côté). Le dessin est posé à plat sur la face cliquée, il n'épouse pas une surface courbe.
- **Assembler** : deux faces mises en contact, centre contre centre. Ce n'est pas l'assemblage d'Orca : aucun lien ne reste entre les pièces.
- **Instances** : de simples copies, regroupées pour pouvoir retirer la dernière. Modifier l'une ne change pas les autres.
- **Clic sur une face** : un seul mécanisme (`viewport/viewportFacePick.ts`), partagé avec « Poser sur une face ».
- **Poser sur une face** (ajout du 2027-01-01, demande de l'utilisateur) : faces d'appui surlignées comme dans Orca, portage de
  `LayOnFace.cpp` et `GLGizmoFlatten.cpp` (AGPL-3.0, cités dans les fichiers et les crédits ; ces fichiers dérivés restent sous AGPL-3.0).
  L'enveloppe convexe exacte vient de Manifold. Les faces sont celles du modèle sélectionné, ou de tous ceux du plateau sans sélection.
- **Historique** : tout résultat remplace ses modèles en une étape. Un modèle sorti d'une entrée n'est détruit que si aucune autre entrée
  ne peut le rendre.

## Conséquences

Les textures d'un GLB ne suivent pas un modèle refait, comme pour Couper. Restent grisés, faute de données du moteur : scinder en pièces, vue
de l'assemblage, couleur, supports, couture et surface irrégulière peints, oreilles, hauteur de couche variable.
