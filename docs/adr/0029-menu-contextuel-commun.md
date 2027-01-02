# ADR 0029 — Un seul dictionnaire pour les quatre menus contextuels

Date : 2027-01-02. Décision de l’utilisateur.

## Décision
- Le clic droit de la vue 3D reprend les commandes d’Orca Slicer, sous quatre formes au choix : Cascade, Deux volets, Roue,
  Recherche. Le choix se fait dans le menu lui-même, « Apparence du menu » (onglet ou secteur dans Deux volets et Roue,
  bouton dans Cascade et Recherche).
- Le contenu vient d’un seul fichier, `src/shell/contextMenu/dictionary.ts` : pour chaque cible (modèle, plaque, vide, et les
  espaces Prévisualisation, Modélisation, Dev), des familles, des groupes et des identifiants de commandes.
- Nom, aide, icône et effet d’une commande viennent de `src/shell/fidele` (`catalogue.json`, `iconNames.ts`, `commands.ts`),
  comme pour la barre des menus et la barre d’outils.
- Par défaut : Deux volets à la souris, Roue au doigt et dans le thème Plateau (`printbed`). Les deux choix sont enregistrés
  séparément (`src/utils/contextMenuPrefs.ts`).
- Au doigt, un appui long ouvre la Roue ; le doigt glisse autour sans se lever, et se lever sur une commande la lance.
- Les modèles pratiques restent une bibliothèque d’images ; leur titre (`src/utils/practicalModelTitles.json`) se masque dans
  « Apparence du menu ».

## Pourquoi
L’utilisateur ne veut pas avoir à demander, à chaque ajout, que l’élément soit mis dans tous les menus. Une liste par menu
finirait par diverger ; avec une source unique, un ajout est partout ou nulle part.

## Conséquences
- `dictionary.test.ts` échoue si une commande manque dans l’une des quatre formes, n’a pas d’icône, n’est pas au catalogue, ou si
  un menu nomme lui-même une commande.
- Une commande pas encore branchée est au dictionnaire avec l’état « pas disponible » (ADR 0026), jamais absente d’un seul menu.
- Le réglage « Niveau de flou sous le plateau » de l’ancien menu n’est pas repris : il n’a pas d’effet dans les thèmes proposés.
