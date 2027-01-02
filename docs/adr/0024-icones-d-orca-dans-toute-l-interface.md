# ADR 0024 : les icônes d'Orca Slicer dans toute l'interface

Date : 2027-01-01. Statut : accepté. Demandes de l'utilisateur : « mettre au max des icônes dans l'interface », puis « ne pas dessiner les
manquantes : appliquer seulement les existantes. On créera les icônes manquantes ensuite ».

**Contexte.** 174 commandes sur 271, les 7 pages et les 49 groupes de réglages n'avaient pas d'icône. L'ADR 0005 réservait l'interface au
jeu maison ; les icônes d'Orca n'étaient admises que pour la barre d'outils et les touches du plateau (2026-12-28).

## Décision

- **Source** : `resources/images` d'OrcaSlicer, version 2.5.5 (commit 3c88cf7), fichiers copiés tels quels dans `src/lib/icons/orca`.
- **Correspondance** : une seule table, `src/shell/fidele/iconNames.ts`. Les groupes de réglages suivent `Tab.cpp` d'Orca. `o:fichier`
  désigne une icône d'Orca ; un nom simple, un glyphe maison.
- **Aspect** : `OrcaIcon` ramène les traits au gris clair de la barre d'outils et le vert d'Orca à l'orange d'Apex. Ces accents orange sont une
  exception voulue à « un ou deux oranges par écran ».
- **Rien n'est dessiné.** Quand Orca n'a rien et que le jeu maison a déjà le mot juste (Modélisation, Dev, groupes Multi-axes), le glyphe
  maison sert, avec un trait de 1,5 pour s'accorder à ceux d'Orca.
- **Une icône trompeuse est pire qu'aucune** : sans équivalent de même sens, la commande reste sans icône. Les icônes d'Orca pour importer, exporter et
  supprimer dans ses menus sont vides : elles ne sont pas reprises.
- **Les pages de réglages** (Qualité, Solidité…) n'ont pas d'icône (utilisateur, même jour). Elles tiennent sur une ligne qui s'estompe et défile
  (molette, ou clic sur le dernier onglet visible), avec le trait orange des espaces de travail (`CategoryTabs.tsx`).
- **Repère rose bonbon** : en développement, toute icône qui ne vient pas d'Orca est rose, pour voir ce qui reste à refaire. Une icône
  redessinée sur le thème d'Orca ne doit plus porter la classe `apex-icon`. Le repère est absent de l'application livrée (`DEV_MODE`).
- Les onglets perdent leurs icônes quand la fenêtre est trop étroite (moins de 1160 px ; 1440 px pour « Apex Printbed »).
- **L'espace Calibration est supprimé** (utilisateur, même jour) : le menu Calibration du haut suffit.

## Reste à dessiner

111 commandes et un groupe de réglages (« Lissage non planaire »). `iconNames.test.ts` refuse que ce nombre augmente.

- **Fichier** : Nouvelle fenêtre, Fichiers récents, Exporter, support_buse.3mf.
- **Importer** : OBJ, AMF ou 3MF…, Autres formats : STEP, SVG, Archive Zip…, Réglages….
- **Exporter** : Tous les objets en un seul STL…, Tous les objets en plusieurs STL…, Tous les objets en un seul DRC…, Tous les objets en plusieurs DRC…, 3MF générique…, Fichier tranché de la plaque…, Fichiers tranchés de toutes les plaques…, Parcours d'outil en OBJ…, Ensemble des préréglages….
- **Édition** : Tout supprimer, Dupliquer la plaque actuelle, Tout sélectionner sur toutes les plaques, Tout désélectionner.
- **Affichage** : Vue en perspective, Vue orthogonale, Perspective automatique, Navigateur 3D, Quadrillage, Étiquettes des objets, Volumes de collision, Contour de la sélection, Fil de fer, Têtes doubles, Réglages de la souris 3D, Vue réaliste, Rayons X, Vue en coupe, Mode focus, Centre de masse, Cadre de rendu 4K, Niveau de flou sous le plateau, Replier le panneau de gauche.
- **Vues de la caméra** : Dessus, Dessous, Face, Arrière, Gauche, Droite, Plaque actuelle.
- **Préréglages** : Paquet de préréglages…, Modules…, File d'envoi….
- **Aide** : Assistant de configuration, Afficher le dossier de configuration, Migrer les préréglages de filament, Test de performances de la vue 3D, Astuce du jour.
- **Calibration** : Artefacts verticaux, Guide de calibration.
- **Barre des menus** : Édition, Affichage, Calibration, Préréglages, Aide, Assistant.
- **Découper et exporter** : Découper le plateau, Découper la plaque, Tout découper, Exporter le fichier tranché de la plaque, Exporter tous les fichiers tranchés, Envoyer, Tout envoyer.
- **Imprimante** : Type de buse, Type de plateau.
- **Filaments** : Sélecteur de filaments, Fusionner avec, Décomposer la couleur.
- **Traitement** : Global, Par objet, Simple, Avancé, Expert, Préréglage de traitement, 0,20 mm standard, 0,12 mm fin.
- **Liste des objets** : Liste des objets, Pièce, modificateur, Instance, Plage de hauteur, Sélection multiple, Filament de l'objet.
- **Plaque** : Plaque 1, Plaques du projet.
- **Repère de vue** : Cube de vue, Perspective.
- **Prévisualisation** : Portée des couleurs, hors-portée en gris, Précision du rendu, Informations du fichier, Curseur de trajectoire, Curseur d'ordre d'impression, Une seule couche, Vitesse de lecture, Afficher la buse, Afficher la tête d'outil.
- **Multi-axes** : Mode de tranchage, Surface-conformal, Angle max. buse-paroi, Longueur de la buse, Inter-couches, 3 axes, 5 axes.
- **Appareil** : Ignorer un objet en cours d'impression, Module réseau d'un fabricant.
