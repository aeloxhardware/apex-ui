# RELEASES

Historique de toutes les versions du logiciel Apex (numéro de version), et non des Releases GitHub. Seul lien avec la publication : le compteur Builds (voir `CLAUDE.md`). Format et règles de numérotation : section « Versioning » de `CLAUDE.md`.

**Version actuelle : `alpha-0.2.4.7.5.0.2.758`**

`<préversion>-<public>.<global>.<majeur>.<moyen>.<mineur>.<add-ins>.<correctif>.<builds>`

## alpha-0.2.4.7.5.0.2.758 — 2027-01-02

- Contrôle de qualité du code repassé au vert : 30 fichiers mis en forme, quatre fonctions trop complexes découpées, exports inutilisés retirés. Aucun effet visible, contrat 34.

Demande : « s'il te plaît » (nettoyer les points de qualité de l’interface).

**Niveau monté : Correctif** (alpha-0.2.4.7.5.0.1.757 → alpha-0.2.4.7.5.0.2.758) : contrôle en échec corrigé (Builds +1). **Pas plus haut** : rien d’ajouté.

## alpha-0.2.4.7.5.0.1.757 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : analyse du rythme des scènes, sans nouveau rendu ; aucun changement de l’application.

Demande : « Quelles sont les scènes où on est le plus pressé ? ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.5.0.1.756 — 2027-01-02

- Huit erreurs de types et un test en échec (gizmo de rotation) corrigés ; commit de tout le travail en attente de l’interface depuis la version 662. Aucun effet visible, contrat 34.

Demande : « Très bien. » (corriger le test et les types, puis commiter et pousser l’interface).

**Niveau monté : Correctif** (alpha-0.2.4.7.5.0.0.755 → alpha-0.2.4.7.5.0.1.756) : erreurs qui faisaient échouer les contrôles (Builds +1). **Pas plus haut** : rien d’ajouté.

## alpha-0.2.4.7.5.0.0.754 — 2027-01-02

- Menu du clic droit de la vue 3D refait avec les commandes d’Orca Slicer, sous quatre formes au choix : Cascade, Deux volets (par défaut à la souris), Roue (par défaut au doigt et dans le thème Plateau), Recherche. Le choix se fait dans le menu, « Apparence du menu ».
- Au doigt : un appui long ouvre la Roue, le doigt glisse autour et se lève sur la commande voulue.
- Modèles pratiques : toujours en bibliothèque d’images, chacun avec un titre, masquable dans « Apparence du menu ».
- Commandes nouvelles : centrer, poser sur la plaque, symétrie X/Y/Z, aligner, distribuer ; annulables.
- Un seul dictionnaire pour les quatre menus (ADR 0029), avec sa règle dans `CLAUDE.md` et un test qui refuse un oubli.
- Retiré avec l’ancien menu : le curseur « Niveau de flou sous le plateau », sans effet dans les thèmes proposés.

La version 753 (contrat 34 du moteur) est décrite dans `apex/VERSIONS.md`.

Demande : « Ajouter aux menus […] "Apparence du menu" et laisser choisir entre 1,2,3 et 5 […] un dictionnaire commun qui est chargé par tous ».

**Niveau monté : Mineur** (fonction nouvelle : menu contextuel complet et ses commandes ; Add-ins et Correctif à 0, Builds +1). **Pas plus haut** : une seule partie de l’interface change, aucun format ni contrat du moteur.

## alpha-0.2.4.7.4.9.0.752 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : banc de capture corrigé pour ne plus ouvrir de fenêtre d’erreur ; aucun changement de l’application.

Demande : « peut-on arrêter de spammer ça? ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.9.0.751 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : onzième essai 1080p25 (scène AMS allongée de 2,40 s avec une deuxième bobine, fin immobile de l’animation de texte raccourcie d’autant) ; aucun changement de l’application.

Demande : « Étendre la scène sur l’AMS et manger sur apex slam ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.9.0.750 — 2027-01-02

- Analyse et essais de l’outil d’édition du G-code par nœuds (noyau mesuré sur deux fichiers, geste souris dans l’application) ; correctifs proposés, aucun code changé.

Demande : « analyser l’outil, tester son fonctionnement et déduire des correctifs ».

**Niveau monté : Builds** (analyse seule). **Pas plus haut** : rien corrigé ni ajouté.

## alpha-0.2.4.7.4.9.0.749 — 2027-01-02

- Transitions discrètes (environ un quart de seconde) : le panneau de gauche glisse pour se rétracter et revenir, le panneau de droite s’élargit en douceur, le contenu d’un onglet apparaît en fondu, le repère de vue et ses outils suivent. Coupées si le système demande moins d’animations. Maquette du panneau Édition animée de même.

Demande : « Avec de petites animations discrètes s’il te plaît, pour que ça reste fluide à l’œil ».

**Niveau monté : Add-ins** (petites animations ajoutées ; Correctif à 0, Builds +1). **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.7.4.8.0.748 — 2027-01-02

- Apex Studio lancé en mode développement ; aucun changement de l’application.

Demande : « lancer Apex ».

**Niveau monté : Builds** (application lancée et vérifiée, aucun code changé). **Pas plus haut** : rien corrigé ni ajouté.

## alpha-0.2.4.7.4.8.0.747 — 2027-01-02

- Prévisualisation, onglet Édition : le panneau de réglages de tranchage se rétracte (il revient en quittant l’onglet) et le panneau Édition s’élargit à 620 px, en deux colonnes. Maquette d’une refonte compacte du panneau, hors du dépôt, en attente de l’avis de l’utilisateur.

Demande : « En mode Édition, rétracter le panneau de réglages de tranchage et étendre le panneau Édition […] proposer une refonte […] type Orca, qui prendrait moins de place ».

**Niveau monté : Add-ins** (comportement de mise en page ajouté ; Correctif à 0, Builds +1). **Pas plus haut** : aucune fonction d’édition nouvelle, la refonte n’est que proposée.

## alpha-0.2.4.7.4.7.0.746 — 2027-01-02

- Prévisualisation : le curseur de vitesse de lecture n’est plus aimanté aux préréglages (0,01×, 1×, 4×…) ; il prend toute valeur, les boutons de préréglage restent.

Demande : « Désactiver le magnétisme aux points clés du curseur ».

**Niveau monté : Add-ins** (comportement d’une commande changé à la demande ; Correctif à 0, Builds +1). **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.7.4.6.1.745 — 2027-01-02

- Carte de conversion 3 axes → polaire de nouveau affichée pour les G-codes écrits par Apex (Aeolis, Ardor), en pied du panneau de Prévisualisation, à sa largeur. Les deux convertisseurs ne recopient plus la cinématique « cartesian » de la source : le fichier converti restait vu comme 3 axes et l’Édition restait bloquée. Fichiers Apex à 5 axes : pas de conversion (l’orientation serait perdue), message propre dans l’Édition.

Demande : « réafficher la boîte de conversion du G-code […] corriger ça avec les G-code générés par Aeolis et Ardor […] un peu plus propre que ça ».

**Niveau monté : Correctif** (carte disparue et édition bloquée : des bogues ; Builds +1). **Pas plus haut** : aucune commande ni fonction nouvelle.

## alpha-0.2.4.7.4.6.0.744 — 2027-01-02

- Menus du clic droit repris d’Orca Slicer 2.5.5 : cinq maquettes cliquables (cascade, deux volets, roue, barre, recherche), hors du dépôt, en attente du choix de l’utilisateur ; aucun changement de l’application.

Demande : « Peut-on faire en sorte que les clics droits entraînent les mêmes menus que ceux d’Orca Slicer ? Proposer 5 designs bien différents de menus puis je choisis ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel, le menu sera fait après le choix.

## alpha-0.2.4.7.4.6.0.743 — 2027-01-02

- Prévisualisation, bande du bas : la frise « Ordre d’impression » (second curseur) est supprimée ; le curseur de lecture prend toute la largeur ; dessous, colonnes Lecture (boutons, point, vitesse), Inclinaisons et Axes.

Demande : « Supprimer le deuxième curseur pas entouré en bleu, un suffit, et réorganiser l’interface ».

**Niveau monté : Add-ins** (réorganisation de commandes existantes ; Correctif à 0, Builds +1). **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.7.4.5.0.742 — 2027-01-02

- Prévisualisation, vitesse de lecture : curseur, zone numérique à flèches et boutons de préréglage (à la place de la liste déroulante), sur leur propre rangée ; à leur place dans la rangée quand la bande est repliée.
- Axes (bande du bas et panneau de droite) : X et Y comptés depuis le bord du plateau (0 à 220), Z de 0 à 140 ; pour un fichier XYZAB, axes A et B du fichier ramenés dans 0–360° avec leur barre et curseur (à la place de B/C, inclinaison et azimut de l’outil). Mots A et B conservés au retour du worker d’analyse.

Demande : « Remettre un curseur et une zone numérique avec flèches en plus des boutons […] mettre des curseurs sur les axes A et B. Mettre la portée des axes de 0 à leur valeur maximale et non de x à -x. »

**Niveau monté : Add-ins** (de nouvelles commandes et deux barres d’axes ; Correctif à 0, Builds +1). **Pas plus haut** : aucune fonction nouvelle, la vitesse et les axes existaient déjà.

## alpha-0.2.4.7.4.4.3.741 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : dixième essai 1080p25 (scène d’impression du Benchy retirée) ; aucun changement de l’application.

Demande : « Supprimer la scène d’impression du Benchy (pas de death) ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.4.3.740 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : dixième essai 1080p25 (vue recentrée sur le G-code pendant l’orbite d’impression) ; aucun changement de l’application.

Demande : « centrer la vue sur le Gcode stp ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.4.3.739 — 2027-01-02

- Plantage au chargement au lancement (`PRINTER_RANGES` déplacé par un travail en cours) ; résolu par ce travail lui-même, la retouche d’imports faite ici a été annulée.

Demande : « lancer Apex ».

**Niveau monté : Correctif** (diagnostic d’un plantage au chargement ; Builds +1). **Pas plus haut** : rien d’ajouté ; le Correctif a été monté avant de voir que la retouche devenait inutile, le numéro n’est pas redescendu.

## alpha-0.2.4.7.4.4.2.738 — 2027-01-02

- Lancement d’Apex Studio en mode développement ; aucun changement de l’application.

Demande : « lancer Apex ».

**Niveau monté : Builds** : simple lancement. **Pas plus haut** : rien corrigé ni ajouté.

## alpha-0.2.4.7.4.4.2.737 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : neuvième essai 1080p25 (fin de l’animation de texte retardée de 0,32 s de plus, scène AMS allongée d’autant) ; aucun changement de l’application.

Demande : « Encore 0.33s plus tard stp, vraiment synchro ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.4.2.736 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : huitième essai 1080p25 (scène de gestion des matériaux dans l’AMS, fin de l’animation de texte retardée de 4,48 s) ; aucun changement de l’application.

Demande : « la fin de apex_slam 4 secondes 48 plus tard », « une démonstration du nouveau système de gestion des couleurs et matériaux en forme d’AMS ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.4.1.734 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : septième essai 1080p25 (animation de texte avant le flash, plateau vide avant la lecture, vue orbitale puis bouton lecture, impression du Benchy en orbite) ; aucun changement de l’application.

Demande : « avant le flash blanc, afficher apex_slam_4K ; vue orbitale, bouton lecture puis impression du Benchy en orbite », « ne pas montrer le G-code avant le début de l’animation ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.4.1.733 — 2027-01-02

- « Désinstaller Apex Studio » devient un panneau à part, sous « Paramètres » (plus un onglet), avec le texte donné par l’utilisateur et un bouton rouge (variante `danger` d’ApexButton, rouge réservé aux actions destructrices).

Demande : « Non, un PANNEAU à part ! Avec un bouton rouge ».

**Niveau monté : Correctif** (alpha-0.2.4.7.4.4.0.732 → alpha-0.2.4.7.4.4.1.733) : la première version ne répondait pas à la demande (Builds +1). **Pas plus haut** : rien de nouveau, le même bouton présenté autrement.

## alpha-0.2.4.7.4.4.0.732 — 2027-01-02

- Paramètres rangés en onglets (Affichage, Général, Prévisualisation, Algorithme, plus Désinstaller de la version 731), avec le nouveau composant `ApexTabs` ; « Paramètres du projet » reste un panneau séparé à côté.
- L’onglet « Projet » de la barre du haut est retiré : son contenu est déjà dans Paramètres.

Demande : « Instaurer dans les paramètres un système d’onglet, et supprimer l’onglet Projet puisque ses fonctions sont déjà dans les Paramètres », puis « garder quand même le panneau projet en tant que séparé ».

**Niveau monté : Add-ins** (alpha-0.2.4.7.4.3.0.731 → alpha-0.2.4.7.4.4.0.732) : un système d’onglets ajouté, un onglet en double retiré (Builds +1). **Pas plus haut** : les mêmes réglages, seulement rangés autrement ; aucune fonction nouvelle.

## alpha-0.2.4.7.4.3.0.731 — 2027-01-02

- Nouvel onglet Paramètres › Désinstaller : panneau « Désinstaller Apex Studio » avec un seul bouton, et ce qui est retiré ou conservé. Il remplace le bouton enfoui dans Général ; hors installation Windows, le bouton est visible mais inactif, avec l’explication.

Demande : « qu’il soit extrêmement simple de désinstaller Apex Studio, avec carrément un panneau […] dans les réglages ».

**Niveau monté : Add-ins** (alpha-0.2.4.7.4.2.2.730 → alpha-0.2.4.7.4.3.0.731) : un panneau et son bouton (Builds +1). **Pas plus haut** : la désinstallation existait déjà, seule sa place change ; aucune fonction notable nouvelle.

## alpha-0.2.4.7.4.2.2.730 — 2027-01-02

- Import des filaments d’Orca : un filament n’hérite plus des modèles de base d’un autre fabricant (`fdm_filament_abs`… portent le même nom partout), mais des siens puis de la bibliothèque commune d’Orca. Défaut présent depuis l’origine du script : au moins 274 filaments de la liste actuelle portent une valeur d’un autre fabricant. Test ajouté ; `public/filaments.json` n’est pas régénéré.

Demande : « Pourquoi des filaments ont disparu de 2.5.5 ? » (défaut trouvé en cherchant la réponse).

**Niveau monté : Correctif** (valeurs fausses à l’import ; Builds +1). **Pas plus haut** : rien d’ajouté, interface inchangée.

## alpha-0.2.4.7.4.2.1.729 — 2027-01-02

- Lignes des réglages de tranchage : plus de zoom ni de surlignage au survol (les deux habillages).

Demande : « le petit effet de zoom et surlignage de survol de chacune des lignes textuelles de paramètres de tranchage est de trop, l’effacer ».

**Niveau monté : Correctif** (un effet gênant est retiré ; Builds +1). **Pas plus haut** : rien d’ajouté à l’interface.

## alpha-0.2.4.7.4.2.0.726 — 2027-01-02

- Clip d’annonce d’Apex (hors du dépôt) : sixième essai 1080p25 (au clic, seul le curseur s’enfonce ; plus aucun effet sur les boutons) ; aucun changement de l’application.

Demande : « effet d’enfoncement sur la souris, ne rien ajouter sur les boutons ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.2.0.725 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : cinquième essai 1080p25 (souris ×1,5, bouton qui s’enfonce au clic, sphère de l’Assistant à vitesse normale, chevrons retirés) ; aucun changement de l’application.

Demande : « taille de la souris ×1,5 et effet d’enfoncement à la place du rond du clic », « sphère de l’Assistant à une vitesse normale », « supprimer ces petits chevrons ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.2.0.724 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : quatrième essai 1080p25 (orbite continue pendant la simulation d’impression, contours lumineux retirés) ; aucun changement de l’application.

Demande : « orbiter pendant la simulation d’impression » puis « supprimer aussi ces animations supplémentaires de contour ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.2.0.723 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : troisième essai 1080p25 (curseur Apex, molette à souris fixe, menu du sélecteur animé, effets) ; aucun changement de l’application.

Demande : « Améliorations supplémentaires… » puis « Alors, le rendu ? », « en basse résolution hein ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.2.0.722 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.2.0.721 — 2027-01-01

L’import des profils d’Orca lit les fichiers `.opc` d’OrcaSlicer 2.5 (`scripts/profiles/read-opc.cjs`) en plus des `.json`, et applique les profils `include`. Vérifié sur les 73 fabricants de la 2.5.5 : 1 248 imprimantes et 89 704 valeurs comparées aux `.json` publics d’Orca, sans autre écart que ses propres conversions. Le catalogue (`profiles/`, `public/filaments.json`) n’est pas modifié. Demande : « Les profils *.opc ne sont pas compatibles Apex? Peut-on rendre Apex compatible avec ces profils? Il les convertirait. »

**Niveau monté : Add-ins** (1 → 2, Correctif à 0, Builds 720 → 721) : un format de plus à l’import. **Pas plus haut** : outil de préparation du catalogue, rien de nouveau dans l’interface.

## alpha-0.2.4.7.4.1.0.720 — 2027-01-01

- Fiche d’un motif de remplissage : apparition et disparition en fondu léger, et flou de l’arrière-plan qui se résorbe progressivement à la fermeture au lieu de disparaître d’un coup.

Demande : « Ajouter au dialogue un défloutage progressif à la fermeture et une animation légère d’apparition/disparition ».

**Niveau monté : Add-ins** (alpha-0.2.4.7.4.0.1.719 → alpha-0.2.4.7.4.1.0.720) : petite chose ajoutée à une fiche existante. **Pas plus haut** : aucune nouvelle fonction (pas Mineur).

## alpha-0.2.4.7.4.0.1.719 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.718 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.716 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.715 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.714 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.713 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.712 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.711 — 2027-01-01

Aucun changement de code. Réponse : la mise à jour automatique ne suit pas Orca Slicer. Les profils et icônes d’Orca sont des copies, mises à jour seulement quand on les réimporte puis qu’on publie une version. Constat : OrcaSlicer 2.5.5 livre ses profils en fichiers `.opc`, que `scripts/profiles/` ne lit pas ; la version d’Orca importée n’est notée nulle part. Demande : « Tient-il compte des updates des produits Orca comme les profils? »

**Niveau monté : Builds** (710 → 711, niveau par défaut d’un message ; 710 est une version du moteur). **Pas plus haut** : rien corrigé ni ajouté.

## alpha-0.2.4.7.4.0.1.709 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « la souris ne pointe pas aux bons endroits… » (scènes refaites) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.4.0.1.708 — 2027-01-01

Mise à jour automatique rendue opérante pour le prochain installateur (ADR 0027). Clé publique ajoutée ; remplacement des fichiers fait par un relais une fois Apex fermé (`electron/update-apply.cjs`), car Windows verrouille `app.asar` pendant qu’il tourne ; l’exe et les paquets Python ne changent plus à chaque construction, donc ne sont plus retéléchargés ; pré-releases suivies pendant l’alpha ; téléchargement figé abandonné. Installateur : dossier de l’utilisateur par défaut, Program Files refusé, paquet refusé si l’application ne sait pas se mettre à jour. `pnpm update:e2e` rejoue une vraie mise à jour. Demande : « Pour l'instant, mettre le système de màj auto dans le slicer et tout verrouiller pour le prochain installateur […] ».

**Niveau monté : Correctif** (0 → 1, Builds 707 → 708) : une fonction déjà présente ne marchait pas, elle est réparée. **Pas plus haut** : aucune commande ni fonction nouvelle pour l’utilisateur.

## alpha-0.2.4.7.4.0.0.707 — 2027-01-01

- « Poser sur une face » surligne les faces sur lesquelles la pièce peut reposer, comme dans OrcaSlicer : survol d’une face, clic pour la mettre contre le plateau. Portage de `LayOnFace.cpp` et `GLGizmoFlatten.cpp` d’OrcaSlicer (AGPL-3.0, citation dans les crédits).
- Les faces sont celles du modèle sélectionné, ou de tous les modèles du plateau sans sélection ; seul un clic sur une face surlignée agit.

Demande : « Pour l’outil Poser sur une face, détecter les faces principales de l’objet et les surligner, comme dans orca slicer (récupérer l’outil d’Orca et mettre la citation) ».

**Niveau monté : Mineur** (alpha-0.2.4.7.3.1.0.706 → alpha-0.2.4.7.4.0.0.707) : fonction nouvelle et notable d’un outil existant (Builds +1). **Pas plus haut** : Moyen et au-dessus : un seul outil est concerné, sans nouvel espace ni fonction de tranchage.

## alpha-0.2.4.7.3.1.0.706 — 2027-01-01

- Le logiciel PC s’appelle « Apex Studio » dans tous les textes qui le désignent (interface, fenêtres, installateur, désinstalleur, mise à jour, en-tête des G-code convertis, paquet macOS) ; « Apex » reste le nom de l’ensemble (marque, imprimante, moteur, formats, thèmes). L’exécutable Windows reste « Apex Slicer.exe », ainsi que l’identifiant et la clé de registre, pour que la mise à jour des installations existantes fonctionne (ADR 0028).

Demande : « Remplacer les occurences de Apex par Apex Studio […] seulement les occurences appropriées ».

**Niveau monté : Add-ins** (alpha-0.2.4.7.3.0.0.705 → alpha-0.2.4.7.3.1.0.706) : petit changement de libellés, sans nouvelle fonction (Builds +1). **Pas plus haut** : aucune fonction nouvelle ni modifiée ; pas Correctif : ce n’est pas la réparation d’un bogue.

## alpha-0.2.4.7.3.0.0.705 — 2027-01-01

- Motif de remplissage : le menu s’intitule « Motif de remplissage - clic droit sur un motif pour en savoir plus » ; chaque tuile donne au bas de l’écran son motif et son usage, et le fond du menu a son propre texte.
- Clic droit sur une tuile (motif indisponible compris) : fiche du motif, avec quatre vues (une couche, deux couches superposées, empilement en volume, densité plus forte) et ses emplois, points forts et limites. Les vues sont des schémas de principe, pas les trajectoires du moteur ; les motifs hors moteur sont décrits d’après la documentation d’OrcaSlicer, non mesurée par Apex.

Demande : titre, tooltip de bas d’écran sur chaque remplissage et sur le panneau, fiche au clic droit.

**Niveau monté : Mineur** (alpha-0.2.4.7.2.2.0.704 → alpha-0.2.4.7.3.0.0.705) : nouvelle fonction notable (la fiche des motifs). **Pas plus haut** : ni nouvel espace ni nouveau moteur, le choix du motif fonctionne comme avant.

## alpha-0.2.4.7.2.2.0.704 — 2027-01-01

- Bouton « Interrompre » dans le panneau de progression du tranchage. Une demande faite pendant la préparation n’est plus perdue, le panneau reste ouvert après un passage par Paramètres ou Accueil, et sous macOS les sous-processus du moteur sont arrêtés aussi ; contrat inchangé.

Demande : « Pendant le tranchage, ajouter une option d’interruption de l’opération ».

**Niveau monté : Add-ins** (un bouton de plus, Builds +1). **Pas plus haut** : l’annulation existait déjà dans le moteur et le contrôleur, seule sa commande manquait ; les corrections autour d’elle la rendent fiable.

## alpha-0.2.4.7.2.1.1.703 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « commencer par du 1080p 25fps » (essai livré) […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.1.702 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « Pourquoi ça prend tant de temps ? » […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.1.701 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « On rend en combien ? » […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.1.700 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : point d’avancement de l’essai 1080p25 ; aucun changement de l’application.

Demande : « Alors ? » […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.1.697 — 2027-01-01

Aucun changement de code. Diagnostic de l’installateur Windows déjà distribué (fichier nommé 627, application 618), inspecté sans l’exécuter : il contient le code de mise à jour mais pas la clé publique, donc ces installations ne peuvent recevoir aucune mise à jour automatique. Second blocage : il propose Program Files par défaut, où l’application, lancée sans droits administrateur, ne peut pas écrire. Demande : « Hors développement, j'ai release un installateur récemment ; puis-je envoyer des mises à jour? »

**Niveau monté : Builds** (696 → 697, niveau par défaut d’un message). **Pas plus haut** : les défauts sont expliqués, pas corrigés (Correctif), et rien n’est ajouté.

## alpha-0.2.4.7.2.1.1.696 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : essai en 1080p à 25 images par seconde lancé, mouvement de la découpe refait dans le scénario ; aucun changement de l’application.

Demande : « ne peut-on pas commencer par du 1080p 25fps pour être sûr […] avant de faire tourner un 3090 pendant 25min ? ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.1.695 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : caméra de l’aperçu G-code rendue continue dans le scénario ; aucun changement de l’application.

Demande : « L’aperçu Gcode aussi » […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.1.694 — 2027-01-01

- Clip d’annonce d’Apex (hors du dépôt) : diagnostic des saccades de l’animatique, texte de l’Assistant désormais écrit lettre par lettre dans le scénario ; aucun changement de l’application.

Demande : « C’est normal si les zooms sont tout saccadés ? » […] « seulement les déplacements dans l’espace 3d », « l’apparition du texte Assistant aussi ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.0.692 — 2027-01-01

- Clip d’annonce d’Apex : animatique 960×540 (80 s) préparée hors du dépôt pour validation ; aucun changement de l’application.

Demande : « créer un clip préfabriqué pour l’annonce […] environ 1min20 ».

**Niveau monté : Builds** : aucun code ni réglage d’Apex touché. **Pas plus haut** : rien corrigé ni ajouté dans le logiciel.

## alpha-0.2.4.7.2.1.0.691 — 2027-01-01

- **Menu à côté du panneau** (`ApexSideMenu`) pour le motif de remplissage et le mode de tranchage : il se déploie depuis le bord du panneau, a sa couleur, et s’arrête au-dessus de l’Assistant et de la barre du bas. L’ancienne liste qui remplaçait le contenu du panneau, celle qui le poussait et les fenêtres de l’ancien thème sont supprimées.
- **Motifs en tuiles** : dessin de 56 px, nom en petit dessous ; défilement seulement si la fenêtre est trop basse.
- **Disponibilité** (`utils/availability.ts`, ADR 0026) : `finalTooltip`, `unavailableTooltip`, `unavailable`. Hachures et « Arrive bientôt » dans les versions publiques seulement.
- **Versions publiques** : la zone de l’interface, entre les deux bandeaux, ne peut plus défiler (rangée « Fichier » masquée et bande blanche en bas).

Demandes : « Faire un menu qui s’ouvre sur le côté du panneau », « Faire ça pour toutes les occurrences de ce cas, et supprimer le truc courant », « Mettre un effet d’apparition animé à ce menu, assortir sa couleur… », « … que les icônes soient plus grandes et les textes au second plan », « ne hachurer et afficher les tooltips "pas encore disponible" que dans les versions publiques ».

**Niveau monté : Mineur** (1 → 2, Add-ins à 1, Correctif à 0, Builds 690 → 691) : un nouveau type de menu et une règle d’affichage pour toute l’interface. **Pas plus haut** : aucune fonction de tranchage nouvelle.

## alpha-0.2.4.7.1.6.1.690 — 2027-01-01

Serveur de développement mis à jour avec les nouvelles icônes. Il affichait encore `.684` : `vite.config.ts` lisait `package.json` par `require`, qui garde la première valeur ; il relit maintenant le fichier. Deux zones de couleur d’icônes qui n’existent plus (`folder-closed`, `menu_copy`) retirées de `accentZones.ts` : les tests des icônes et de l’interface passent. Demande : « Peut-on update le serv avec les nouvelles icônes ? ».

**Niveau monté : Correctif** (0 → 1, Builds 689 → 690) : un numéro périmé et un test en échec corrigés. **Pas plus haut** : rien d’ajouté.

## alpha-0.2.4.7.1.6.0.689 — 2027-01-01

Motifs de remplissage : les 33 motifs de Creality Print 8.0.0, avec leurs icônes d’origine (vert remplacé par l’orange d’Apex). Les quatre du moteur sont actifs ; les autres sont hachurés, « Arrive bientôt ». Fichiers : `src/lib/icons/creality`, `infillPatterns.ts` (remplace `orcaInfillPatterns.ts`), crédits, charte § 10. Demandes : « Pour les motifs de remplissage, prendre les icônes originales de Creality Print dernière version », puis « Toutes, s’il te plaît. Et on hachurera celles qui ne sont pas encore disponibles ».

**En cours, non terminé** : la refonte des autres icônes (trait fin, détails, couleur ajoutée aux icônes d’Orca, icônes à états) est posée dans le code, mais pas entièrement contrôlée ; l’utilisateur l’a interrompue. La planche `docs/icones/refonte.html` montre encore les anciens dessins.

**Niveau monté : Add-ins** (5 → 6, Correctif à 0, Builds 688 → 689) : des motifs et des icônes de plus. **Pas plus haut** : aucun nouveau motif n’est réalisé par le moteur, aucune fonction nouvelle.

## alpha-0.2.4.7.1.5.0.688 — 2027-01-01

La catégorie Multi-axes a son propre sélecteur Simple / Avancé / Expert, sous la rangée des catégories. Son niveau est mémorisé à part ; celui du titre « Traitement » ne vaut plus que pour les autres catégories et disparaît sur Multi-axes. La recherche d’un réglage Multi-axes monte le niveau de cette catégorie. Demande : « Le panneau Multi-axes doit avoir son propre sélecteur Simple-Avancé-Expert, en-dessous de la catégorie ».

**Niveau monté : Add-ins** (4 → 5, Correctif à 0, Builds 687 → 688) : un sélecteur de plus. **Pas plus haut** : les trois niveaux existaient déjà, aucun réglage ni fonction nouvelle.

## alpha-0.2.4.7.1.4.0.687 — 2027-01-01

Proposition de refonte des icônes, sur une page séparée : `docs/icones/refonte.html` (à ouvrir dans un navigateur). 355 emplacements relus : 103 premières icônes, 62 redessinées, 18 qui remplacent une icône d’Orca, 46 qui changent d’état, 126 gardées. La page montre 34 icônes à états à essayer au clic, 18 interrupteurs et 10 icônes qui suivent une valeur. **Aucune icône de l’application n’a changé.** Défaut relevé, non corrigé : le cadenas de la plaque reste dessiné ouvert quand elle est verrouillée. Demande : « Rescanner toutes les icônes et proposer une refonte, pour l'instant sous forme de table d'icônes sur une page séparée. Porter une attention toute particulière aux icônes dynamiques qui réagissent au clic ou peuvent varier ».

**Niveau monté : Builds** (686 → 687). **Pas plus haut** : c’est une proposition dans la documentation, sans correction (Correctif) ni ajout (Add-ins) dans l’application.

## alpha-0.2.4.7.1.4.0.686 — 2027-01-01

Le bouton « Arêtes du modèle en noir » du cube de vue montre son état dans son icône : un cube plein, dont les arêtes passent en orange quand celles des modèles sont affichées. Glyphes `box-solid` et `box-edges`, qui remplacent `model-edges` ; exception écrite dans la charte des icônes (§ 9). Demande : « Mettre simplement une icône de cube et switcher le thème : plein si les arrêtes ne sont oas affichées, contour si elles le sont », puis « plein si les arêtes ne sont pas affichées, plein avec arêtes oranges si elles le sont ».

**Niveau monté : Builds** (685 → 686). **Pas plus haut** : aucun défaut corrigé (Correctif) ni commande ajoutée (Add-ins), l’icône d’un bouton existant change.

## alpha-0.2.4.7.1.4.0.685 — 2027-01-01

« Arêtes du modèle en noir » quitte Paramètres › Affichage et devient un bouton du cube de vue, dans chaque thème (commande `w.aretes`), toujours désactivé par défaut. Il est éteint en Prévisualisation, qui montre le G-code et non les modèles, et son infobulle le dit. Nouvelle icône maison `model-edges`. Fichiers : `ViewBox`, `ViewCube`, `commands`, `catalogue.json`, `glyphs`. Demande : « Déplacer l'option de Paramètres à un bouon du Viewcube ».

**Niveau monté : Add-ins** (3 → 4, Correctif à 0, Builds 684 → 685) : un bouton de plus, avec son icône. **Pas plus haut** : la fonction existait déjà, elle change de place.

## alpha-0.2.4.7.1.3.1.684 — 2027-01-01

Aucun changement de code : application de bureau Electron relancée, ce que la réponse précédente n’avait pas fait. Demande : « ? » (après « encore »).

**Niveau monté : Builds** (683 → 684, niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.7.1.3.1.683 — 2027-01-01

Aucun changement de code : application de bureau Electron relancée. Demande : « encore ».

**Niveau monté : Builds** (682 → 683, niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.7.1.3.1.682 — 2027-01-01

Aucun changement de code. Diagnostic de la mise à jour automatique : le code est branché au lancement de l’application installée, mais elle ne peut pas fonctionner pour l’instant. La clé publique `electron/update-public-key.pem` est absente (exclue par `*.pem` dans `.gitignore`, jamais commitée) et `aeloxhardware/apex` n’a aucune release publiée. Demande : « L'outil de mise à jour auto est-il actif? Comment fonctionne-t-il? »

**Niveau monté : Builds** (681 → 682, niveau par défaut d’un message). **Pas plus haut** : le défaut est expliqué, pas corrigé (Correctif), et rien n’est ajouté.

## alpha-0.2.4.7.1.3.1.681 — 2027-01-01

Actualiser la page dans l’application de bureau ne vide plus l’Accueil : la fin de l’écran de démarrage est redite à chaque chargement (`electron/splash-done.cjs`, test `splashDone.test.ts`), l’intro du logo se rejoue puis l’Accueil s’affiche. Pendant l’intro, les barres du haut sont de nouveau masquées : la règle était dans `index.css`, que l’application ne charge pas ; elle passe dans `globals.css`. Demande : « S’il-te-plaît-merci » (accord pour les deux corrections proposées).

**Niveau monté : Correctif** (0 → 1, Builds 680 → 681) : deux défauts corrigés. **Pas plus haut** : aucune commande ni fonction ajoutée.

## alpha-0.2.4.7.1.3.0.680 — 2027-01-01

Aucun changement dans Apex : seconde application de démonstration séparée, « Égide », créée de zéro dans `egide`, à côté des dépôts (interface à plat, sans 3D, dont les panneaux, boutons, chiffres et graphiques se démontent et se remontent). Demande : « je ne veux pas une interface contrôlant des modèles 3D avec les mêmes effets, je veux une interface logicielle ayant les mêmes effets (sans 3D ni rien […]) », puis « Proposer une nouvelle appli à partir de zéro ».

**Niveau monté : Builds** (679 → 680, niveau par défaut d’un message). **Pas plus haut** : le code d’Apex n’a pas changé, la démonstration vit hors du dépôt.

## alpha-0.2.4.7.1.3.0.679 — 2027-01-01

Catégories de réglages de Traitement : plus de fond coloré au survol du titre, infobulle « Réduire la catégorie » ou « Développer la catégorie », et en bas de l’écran le nom de la catégorie et ce qu’elle règle (49 textes). Textes dans `src/shell/fidele/groupHelp.json`, à valider par l’utilisateur ; un test refuse une catégorie sans texte. `CustomTooltip` accepte un texte de bulle distinct du titre du bas (`bubble`). Demande : « Ne pas les colorer comme ça au survol, et en infobulle "Réduire la catégorie" et "Développer la catégorie". En tooltip de bas d’écran, afficher des infos sur la catégorie elle-même ».

**Niveau monté : Add-ins** (2 → 3, Builds 678 → 679) : des textes d’aide qui n’existaient pas. **Pas plus haut** : aucune fonction nouvelle, le repli des catégories existait déjà.

## alpha-0.2.4.7.1.2.0.678 — 2027-01-01

Paramètres › Affichage a un interrupteur « Arêtes du modèle en noir », désactivé par défaut. Une arête est retenue quand ses deux faces forment un angle de plus de 25° : les triangles d’une surface plane ou arrondie ne sont pas dessinés. Le calcul se fait hors du fil de l’interface, une fois par géométrie (maillages de deux millions de triangles au plus), et le tracé est un objet à part, absent des exports et du tranchage. Le détecteur, déjà utilisé pour choisir une arête en Modélisation, ne rate plus les bords en lame de couteau (faces presque l’une sur l’autre). Fichiers : `viewportModelEdges`, `modelEdges.worker`, `meshFeatureEdges`, `modelEdgePrefs`, `ModelEdgesSetting`. Demande : « J'aimerais qu'on ajoute au logiciel une fonctionnalité facultative désactivée par défaut dans les paramètres pour marquer en noir les arêtes du modèle. Problème : un STL est composé de triangles, et comment détecter les arêtes principales? »

**Niveau monté : Add-ins** (1 → 2, Correctif à 0, Builds 677 → 678) : un réglage d’affichage de plus dans une page existante ; la correction du détecteur l’accompagne. **Pas plus haut** : ni nouvel espace, ni fonction de tranchage ou d’édition.

## alpha-0.2.4.7.1.1.0.677 — 2027-01-01

Aucun changement de code. Diagnostic : après une actualisation de la page dans l’application de bureau, l’Accueil reste vide, car l’intro du logo attend un signal de fin d’écran de démarrage qui n’est envoyé qu’une fois par lancement (`electron/main.cjs`, `useIntroReady`). Demande : « Quand on actualise la page, les éléments d’accueil disparaissent. Pourquoi? »

**Niveau monté : Builds** (676 → 677, niveau par défaut d’un message). **Pas plus haut** : le défaut est expliqué, pas encore corrigé (Correctif), et rien n’est ajouté.

## alpha-0.2.4.7.1.1.0.676 — 2027-01-01

La bibliothèque de sons est supprimée, avec son lien dans « Merci à eux ». Les sons de l’interface et le crédit de Pixabay restent. Demande : « Supprimer cette bibliothèque ».

**Niveau monté : Add-ins** (0 → 1, Correctif remis à 0, Builds 675 → 676) : un petit élément de l’Accueil change, ici par retrait ; ce n’est pas un défaut corrigé. **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.7.1.0.2.675 — 2027-01-01

Titres Imprimante, Filaments et Traitement plus fins (graisse 600 → 400, comme le trait des icônes) et lignes plus hautes (30 → 38 px) ; texte des sélecteurs et de ces titres centré sur la hauteur réelle des capitales (il était environ 2 px trop haut). « Traitement » reprend la taille des deux autres titres (13 px). Les flèches pour replier les catégories de réglages existaient déjà dans les deux thèmes : vérifiées dans Apex x Orca aux trois niveaux, rien changé. Fichiers : `SettingsDock`, `FnButton.module.scss`. Demandes : « Réduire le poids du texte "Imprimente" "Filament" etc. pour correspondre aux icônes. Élargir aussi ces lignes », « Corriger les erreurs de centrage du texte sur ces sélecteurs », « Les flèches pour développer ou réduire les catégories, les ajouter aussi dans le mode Normal ».

**Niveau monté : Correctif** (1 → 2, Builds 674 → 675) : un défaut de centrage corrigé. **Pas plus haut** : aucune commande ni fonction ajoutée, le reste est un réglage d’apparence.

## alpha-0.2.4.7.1.0.1.674 — 2027-01-01

Aucun changement dans Apex : application de démonstration séparée « Atelier Talos », créée dans `atelier-talos`, à côté des dépôts (huit objets qui se démontent, se remontent et se changent l’un en l’autre, d’après le démontage du réacteur de l’Assistant). Demande : « Très bien, essayer ça, vraiment n’hésite pas à en mettre partout et à varier ».

**Niveau monté : Builds** (673 → 674, niveau par défaut d’un message). **Pas plus haut** : le code d’Apex n’a pas changé, la démonstration vit hors du dépôt.

## alpha-0.2.4.7.1.0.1.673 — 2027-01-01

La bibliothèque de sons n’a plus de bouton « Télécharger » : la licence de Pixabay interdit de distribuer ses sons seuls. L’écoute reste, et un test garde la règle. Demande : « sur Pixabay le bouton Télécharger ce n’est pas permis? Les supprimer, alors ».

**Niveau monté : Correctif** (0 → 1, Builds 672 → 673) : un défaut de conformité corrigé. **Pas plus haut** : aucun élément ni fonction ajoutés, un bouton retiré.

## alpha-0.2.4.7.1.0.0.672 — 2027-01-01

Ligne de titre « Traitement » comme chez Orca : portée (Global / Par objet) à la suite du titre, puis au bout de la ligne niveau de détail, tableau des objets et comparaison des préréglages, à échelle réduite avec l’apparence d’Apex. Le niveau de détail devient trois points : seul le niveau choisi montre son nom quand la ligne dépasse 305 px, sinon son point est mis en évidence (les noms restent dans les infobulles). L’ancienne ligne du dessous est supprimée. Fichiers : `SettingsDock`, `FnGroups` (`compact`, `dots`), `FnButton.module.scss`. Demande : « Déplacer le sélecteur Global/ Ojet au même endroit que celui d'Orca et réduire son échelle » puis « Même chose pour tous les autres éléments à côté de Traiteement, mais garder l'apparence d'Apex (ne modifier que l'échelle) ».

**Niveau monté : Builds** (671 → 672). **Pas plus haut** : aucun défaut corrigé (Correctif) ni commande ajoutée (Add-ins), les mêmes commandes changent de place et d’échelle.

## alpha-0.2.4.7.1.0.0.671 — 2027-01-01

Aucun changement de code. Réponse sur les sons de Sound Lab (React Bits) : fichiers audio exportés utilisables dans Apex sous conditions, version en code exclue. Demande : « oui, mais c’est l’assortiment Sound Lab que je voulais utiliser ».

**Niveau monté : Builds** (670 → 671, niveau par défaut d’un message). **Pas plus haut** : rien corrigé ni ajouté, aucun son intégré.

## alpha-0.2.4.7.1.0.0.670 — 2027-01-01

Aucun changement de code : application de bureau Electron relancée. Demande : « relancer ».

**Niveau monté : Builds** (669 → 670, niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.7.1.0.0.669 — 2027-01-01

Aucun changement de code : réponse sur la licence de React Bits (MIT + Commons Clause), incompatible avec la GPL-3.0 d’Apex. Demande : « Est-il permis d’utiliser les composants React Bits dans notre soft? »

**Niveau monté : Builds** (668 → 669, niveau par défaut d’un message). **Pas plus haut** : rien corrigé ni ajouté, une simple question.

## alpha-0.2.4.7.1.0.0.668 — 2027-01-01

Les icônes d’OrcaSlicer 2.5.5 existantes sont posées dans toute l’interface : menus, onglets, panneau de gauche, 42 groupes de réglages, Appareil, Paramètres, accès rapide ; 111 commandes attendent une icône à dessiner (ADR 0024). Les pages de réglages (Qualité, Solidité…) tiennent sur une ligne qui s’estompe et défile, sans icône, avec le trait orange des espaces. En développement, les icônes qui ne viennent pas d’Orca sont en rose bonbon. L’espace Calibration est supprimé, son menu reste. Demandes : « appliquer seulement les existantes », « ne pas mettre sur plusieurs lignes, à la place estomper progressivement », « Afficher en rose bonbon les icônes non orca », « Supprimer l’espace Calibration ».

**Niveau monté : Mineur** (0 → 1, niveaux inférieurs à 0, Builds 667 → 668) : un changement visible dans toute l’interface. **Pas plus haut** : aucune fonction de tranchage ou d’édition nouvelle, aucun nouvel espace.

## alpha-0.2.4.7.0.0.0.667 — 2027-01-01

Aucun changement de code : discussion sur une application de démonstration séparée, reprenant le démontage-remontage du réacteur de l’Assistant. Demande : « J’adore l’effet mécanique de démontage-remontage du réacteur de l’Assistant, peux-tu faire une app prototypale de démonstration à l’interface futuriste […] ? Pour l’instant, on parle juste ».

**Niveau monté : Builds** (666 → 667, niveau par défaut d’un message). **Pas plus haut** : rien corrigé ni ajouté, une simple discussion.

## alpha-0.2.4.7.0.0.0.666 — 2027-01-01

Neuf icônes grisées de la barre d’outils de Préparation agissent, sans le moteur (ADR 0023) : ajouter et retirer une instance (+ et -), opérations booléennes (B), simplifier, mesurer (U), assembler (Y), relief d’après une image (D), texte et dessin SVG en relief ou en creux. Chaque outil a son panneau sous la barre, et un seul Ctrl + Z annule son résultat. Nouvelle dépendance : Manifold 4.0.0 (Apache-2.0). Corrigé au passage : un modèle supprimé, rendu par Ctrl + Z, puis supprimé de nouveau était perdu pour de bon ; il revient. Demande : « J’ai l’impression qu’on peut rendre utilisable une bonne partie des icônes de la toolbar, non ? »

**Niveau monté : Moyen** (6 → 7, niveaux inférieurs remis à 0, Builds 665 → 666) : neuf outils nouveaux, dont plusieurs changent la géométrie des modèles. **Pas plus haut** : ni nouvel espace, ni nouveau moteur de tranchage.

## alpha-0.2.4.6.1.1.0.665 — 2027-01-01

Aucun changement de code : analyse des icônes de l’interface et de celles d’OrcaSlicer 2.5.5, plan soumis à l’utilisateur (664 : moteur). Demande : « Analyser les icônes de l’UI et les icônes de la dernière version 2.5.5 d’Orca Slicer […] me dire ce que tu vas faire et attendre le feu vert ».

**Niveau monté : Builds** (664 → 665, niveau par défaut d’un message). **Pas plus haut** : rien corrigé ni ajouté, les icônes attendent le feu vert.

## alpha-0.2.4.6.1.1.0.663 — 2027-01-01

Aucun changement de code : application de bureau Electron lancée en mode développement. Demande : « lancer Apex ».

**Niveau monté : Builds** (662 → 663, niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.6.1.1.0.662 — 2027-01-01

L’Assistant devenu humain réagit aux bobines : il suit des yeux celle qu’on tient près de lui et tend les bras, attrape à deux mains celle qu’on lui lance (bouclier si elle est trop rapide), ramasse celle qui est posée sur le plateau, la garde un moment, puis la rend à l’AMS ; on peut la lui reprendre à tout instant (ADR 0022 et 0011). Une capture de mouvement de plus (se baisser pour ramasser, base CMU). Premier commit de tout le travail des versions 629 à 662, interface et moteur. Demandes : « Que le petit humain réagisse aux bobines et puisse les prendre dans les mains », « commit et push tout le travail réalisé », « Push aussi le moteur ».

**Niveau monté : Add-ins** (0 → 1, Correctif à 0, Builds 661 → 662) : une interaction de plus pour l’Assistant humain, qui existe déjà. **Pas plus haut** : ni fonction autonome, ni nouvel espace ; le commit et le push ne montent que Builds.

## alpha-0.2.4.6.1.0.0.660 — 2026-12-31

L’Assistant peut devenir humain (ADR 0022) : une fois sur dix quand ses deux réacteurs sont morts, ou par un bouton du panneau de développeur, il les éjecte (l’un explose au loin, l’autre revient sur lui) et devient un jeune homme réaliste en points de couleur, jusqu’à la fermeture de l’application. Mouvements captés (base CMU, citée dans les crédits) : il marche, court, plonge, s’accroche au plateau, s’y assied, s’y laisse poser, rentre en sautant dans sa bulle, et tape dans le poing que devient la souris laissée 0,6 s devant lui. Un bouclier de points, qui s’ouvre en éventail sur son bras, arrête les explosions et les bobines ; dans la fumée, il tousse et s’en va. Le jet arc-en-ciel est un ruban continu. Demandes : « il devient une forme humaine très réaliste », « Trouver des animations open-source de mocap », « Qu’on puisse le déposer sur le plateau », « qu’il coure vers la sphère, saute », « curseur spécial check », « sauter haut et à plat », « qu’il éjecte d’abord ses réacteurs […] bouclier en points », « ressemblent trop à de petits nuages ».

**Niveau monté : Mineur** (0 → 1, Add-ins et Correctif remis à 0, Builds 659 → 660) : une fonction nouvelle et visible, avec son corps, ses mouvements et ses interactions. **Pas plus haut** : elle reste dans l’Assistant existant, sans nouvel espace ni nouveau moteur.

## alpha-0.2.4.6.0.2.0.658 — 2026-12-31

Le panneau de développeur (Ctrl + Alt + D) a un curseur qui règle les chances qu’un réacteur éteint se démonte. La valeur normale passe de 40 % à 75 %, pour les pannes naturelles aussi ; les deux réacteurs éteints restent à 10 % (ADR 0020). Demandes : « mettre un curseur des probabilités pour [l]e démontage d’un propulseur », « la passer définitivement à 75 ».

**Niveau monté : Add-ins** (1 → 2, Correctif remis à 0, Builds 657 → 658) : un curseur de plus dans un panneau existant, et une valeur changée. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.6.0.1.0.656 — 2026-12-31

Aucun changement de code : application de bureau Electron relancée. Demande : « encore ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.6.0.1.0.655 — 2026-12-31

Un réacteur remonté après un démontage crache un jet de flammes volumétriques arc-en-ciel, avec six phrases à lui (accordées à un ou deux réacteurs) ; quand il parle de trésor, des pièces d’or jaillissent six fois sur dix. Démontage plus fréquent avec un seul réacteur éteint, 40 % au lieu de 29 %, et moins avec les deux, 10 % au lieu de 14 % (ADR 0020). Demande : « panne d’un seul réacteur 40%, les deux 10% […] cracher un jet de flammes volumétrique arc-en-ciel […] animation de petites pièces ».

**Niveau monté : Add-ins** (0 → 1, Correctif remis à 0, Builds 654 → 655) : une petite animation et des phrases de plus dans une panne existante. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.6.0.0.0.654 — 2026-12-31

Aucun changement de code : réponse sur la probabilité d’un démontage de réacteur. Demande : « probabilité d’un démontage ? ».

**Niveau monté : Builds** (653 → 654) : niveau par défaut, simple question. **Pas plus haut** : rien corrigé ni ajouté.

## alpha-0.2.4.6.0.0.0.653 — 2026-12-31

31 commandes grisées de l’interface agissent, d’après OrcaSlicer et sans le moteur : import OBJ, AMF, 3MF et Zip ; export en un STL, un STL par objet ou 3MF générique ; diviser en objets, orienter, poser sur une face, cloner, dupliquer et verrouiller une plaque, objet non imprimable ; étiquettes, surplombs, fil de fer, rayons X, focus, centre de masse, perspective automatique, cadrages ; accès rapide, recherche d’un réglage ou d’un objet, coût de la matière, panneau repliable, dossier de configuration (ADR 0021). Une copie ne se pose plus sur un modèle s’il reste de la place, et la liste des objets ne vide plus la sélection affichée. Demandes : « Quelles fonctions grisées de l'UI peux-tu faire marcher en se basant sur Orca Slicer, qui ne touchent pas au moteur (sauf mini correction)? », « Ensuite, ma foi, t'y mettre parce qu'il faut bien ».

**Niveau monté : Moyen** (5 → 6, niveaux inférieurs remis à 0, Builds 652 → 653) : un ensemble de fonctions nouvelles assez importantes. **Pas plus haut** : ni nouvel espace, ni nouveau moteur.

## alpha-0.2.4.5.2.6.0.652 — 2026-12-31

Ctrl + Alt + D affiche ou masque un panneau de développeur : schéma de l’Assistant volant et trois boutons reliés à ses réacteurs (gauche, droit, les deux) qui les mettent en panne ; dans sa bulle, l’Assistant sort d’abord seul. Absent de l’application livrée (ADR 0020). Demande : « Ctrl-Alt-D engage l’affichage d’un panneau de développeur avec une représentation de l’Assistant volant et trois boutons […] ».

**Niveau monté : Add-ins** (5 → 6, Correctif remis à 0, Builds 651 → 652) : un petit panneau et son raccourci, pour déclencher des pannes qui existent déjà. **Pas plus haut** : outil de développement, aucune fonction nouvelle pour l’utilisateur de l’application.

## alpha-0.2.4.5.2.5.0.651 — 2026-12-31

Avant de démonter un réacteur, l’Assistant monte en haut de la fenêtre sur celui qui reste ; il en baisse ensuite la poussée et tombe pendant tout le démontage et le remontage, puis repart avant le bas (ADR 0020). Six répliques de plus. Demande : « pendant le démontage-remontage d’un propulseur, l’Assistant tombe […], donc faire qu’il doive monter en haut de la fenêtre ».

**Niveau monté : Add-ins** (4 → 5, Correctif remis à 0, Builds 650 → 651) : une étape de plus dans une panne existante. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.5.2.4.0.649 — 2026-12-31

Un réacteur qui lâche avale d’abord de la fumée, sa flamme bleue clignote, il recrache des flammes, puis il meurt et ne fait plus que fumer. Au bas de la fenêtre, l’Assistant rebondit au lieu de ralentir. Double panne moins fréquente : 25 % au lieu de 75 % en recouvrement complet, et moins souvent aussi ailleurs (ADR 0020). Demandes : « Le réacteur doit d’abord avaler de la fumée […] », « il crache de la fumée et ne redémarre pas », « qu’il rebondisse plutôt que de ralentir », « Diminuer la probabilité de deux réacteurs en panne ».

**Niveau monté : Add-ins** (3 → 4, Correctif remis à 0, Builds 648 → 649) : de nouvelles étapes et des rebonds dans les pannes existantes. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.5.2.3.1.648 — 2026-12-31

Entièrement recouvert de fumée, l’Assistant tombe en panne neuf fois sur dix, et des deux réacteurs trois fois sur quatre (70 % en fumée partielle, inchangé). Demande : « Si l’Assistant est entièrement recouvert de fumée, 90% de proba d’un réacteur en panne et 75% de proba des deux ».

**Niveau monté : Correctif** (0 → 1, Builds 647 → 648) : réglage d’une probabilité existante. **Pas plus haut** : ni élément ni fonction ajoutés.

## alpha-0.2.4.5.2.3.0.647 — 2026-12-31

En panne, l’Assistant peut démonter son réacteur : il s’éloigne, grossit, s’ouvre en vue éclatée (40 pièces : capots, carter, soufflante, étages de compresseur, chambre, turbines, postcombustion, tuyère, tuyauterie, accessoires), se remonte et repart. Démonté, il ne pousse plus : l’Assistant penche et perd de la hauteur. Il a aussi du répondant : 26 répliques de plus, dont celles de l’utilisateur (ADR 0020). Demandes : « des fois le réacteur s’éloigne de l’Assistant et se démonte et remonte automatiquement, un peu comme un éclaté […] », « L’Assistant n’est pas une IA esclave […] », « Plus compliqué encore avec plus de composants (×3) », « Quand il est démonté, il doit ne plus fournir de poussée ».

**Niveau monté : Add-ins** (2 → 3, Correctif remis à 0, Builds 646 → 647) : une façon de plus de se sortir d’une panne, et des répliques. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.5.2.2.0.645 — 2026-12-31

Pris dans la fumée, l’Assistant se sauve par la sortie la plus proche et ne tombe en panne que dehors, où on le voit tomber ; la chute est plus franche. L’arrêt d’un propulseur devient spectaculaire : bandes d’anneaux qui s’ouvrent, tournent d’un cran et se referment comme une machine, propulseur qui s’écarte parfois sur un bras, fumée crachée, flammes orange volumétriques. Un simple raté hoquette aussi (ADR 0020). Demandes : « l’Assistant doit dégager pour se sauver (et surtout pour qu’on le voie se crasher […]) », « Rendre plus spectaculaire l’arrêt d’un propulseur […] », « les animations d’anneaux […] plus mécaniques, et le propulseur peut parfois s’écarter ».

**Niveau monté : Add-ins** (1 → 2, Correctif remis à 0, Builds 644 → 645) : une réaction et des effets de plus sur les pannes existantes. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.5.2.1.2.644 — 2026-12-31

Aucun changement de code : application de bureau Electron relancée. Demande : « relancer ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.5.2.1.2.642 — 2026-12-31

Ponctuation de deux messages de panne de l’Assistant corrigée (« Theu ! », « aaaaAAAA-CHAH ! »). Demande : « Corrige les deux détails de ponctuation ».

**Niveau monté : Correctif** (1 → 2, Builds 641 → 642) : deux fautes de ponctuation dans des textes affichés, rien n’est ajouté. **Pas plus haut** : ni nouvel élément, ni nouvelle fonction.

## alpha-0.2.4.5.2.1.1.641 — 2026-12-31

Messages de panne de l’Assistant retouchés par l’utilisateur (éternuements, « Enfin, j’imagine », « pas très réceptif », arrivée ouverte « davantage »…) ; deux fautes de frappe qui empêchaient le fichier de compiler corrigées. Demande : « J’ai modifié et sauvé ».

**Niveau monté : Correctif** (0 → 1, Builds 640 → 641) : des textes affichés sont corrigés, rien n’est ajouté. **Pas plus haut** : ni nouvel élément, ni nouvelle fonction.

## alpha-0.2.4.5.2.1.0.640 — 2026-12-31

Fichier des messages de panne de l’Assistant ouvert dans l’éditeur pour que l’utilisateur le modifie ; deux exports inutiles retirés. Demande : « me montrer le fichier pour que je puisse le modifier ».

**Niveau monté : Builds** (639 → 640) : niveau par défaut, rien ne change pour l’utilisateur de l’application. **Pas plus haut** : ni bug corrigé, ni ajout.

## alpha-0.2.4.5.2.1.0.639 — 2026-12-31

Des particules fusent des explosions (ADR 0019) : 48 par explosion, de l’étincelle au gros éclat, plus ou moins chaudes (du blanc à l’ambre), chacune avec sa traînée de fumée ; en l’air, dans toutes les directions, et à un bord, vers l’intérieur de la fenêtre. Demandes : « Ajouter des particules qui fusent aux explosions volumétriques, avec une traînée de fumée, de différentes tailles et chaleurs », « Et dans toutes les directions pour l’explosion en l’air ».

**Niveau monté : Add-ins** (0 → 1, Builds 638 → 639) : un effet de plus sur l’explosion existante. **Pas plus haut** : ni fonction nouvelle à elle seule, ni espace.

## alpha-0.2.4.5.2.0.0.638 — 2026-12-31

L’Assistant peut tomber en panne d’un ou de deux propulseurs (ADR 0020) : 70 % de risque à chaque passage dans la fumée, rare ailleurs. Le propulseur clignote puis s’éteint ; avec un seul il part dans tous les sens, sans aucun il tombe. Relances ratées, six façons de s’en sortir, environ 140 phrases, sauvetage possible à la souris ; il ne passe jamais sous la fenêtre. Demandes : « Ajouter une mécanique et une probabilité de panne avec des dialogues », « 70% dans la fumée », « le réacteur devrait clignoter, s’éteindre […] », « Afficher les différents messages ».

**Niveau monté : Mineur** (1 → 2, Add-ins et Correctif remis à 0, Builds 637 → 638) : une nouvelle fonction notable de l’Assistant. **Pas plus haut** : ni espace ni moteur nouveau.

## alpha-0.2.4.5.1.4.0.637 — 2026-12-31

La fumée des explosions réagit à l’Assistant et à la souris qui la traversent (ADR 0018) : un passage se creuse et se referme, des lambeaux suivent, le nuage reste en place. L’Assistant n’émet pas de fumée et sa sphère ne se déforme pas. Demandes : « Faire accrocher la fumée […], réagir à la souris aussi », « comme un avion qui sort d’un nuage noir », « ne pas déformer la sphère de points ».

**Niveau monté : Add-ins** (3 → 4, Correctif remis à 0, Builds 636 → 637) : un effet de plus sur l’explosion existante. **Pas plus haut** : pas de fonction nouvelle à elle seule.

## alpha-0.2.4.5.1.3.1.636 — 2026-12-31

Aucun changement de code : application de bureau Electron relancée, pour charger la correction du chemin du moteur. Demande : « relancer ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.5.1.3.1.635 — 2026-12-31

Tranchage rebranché : l’application ne cherchait le moteur que dans un dossier `slicer_engine`, alors que le dépôt cloné s’appelle `apex-engine` (« Moteur de tranchage introuvable »). La recherche est maintenant dans un seul module, `electron/engine-dir.cjs` (testé), utilisé aussi par `schema:sync`, `vectors:sync` et l’empaquetage Windows ; l’ancien nom et `APEX_ENGINE_DIR` restent acceptés. Vérifié en tranchant un cube avec le vrai moteur. Demande : « Un petit branchement ne ferait pas de mal ».

**Niveau monté : Correctif** (et Builds) : un défaut corrigé. **Pas plus haut** : aucune fonction ajoutée.

## alpha-0.2.4.5.1.3.0.634 — 2026-12-31

- **Inter-couches** (R-024) : le mode Element Aeolis a un réglage pour couper les couches locales ajoutées là où l’écart dépasse l’épaisseur maximale. Actif par défaut, comme dans le moteur.
- **Surface incohérente** (R-016) : le message de refus est composé par l’interface depuis les nombres du moteur, donc traduisible ; texte inchangé.
- Variable `APEX_USE_CPP`, que le moteur ne lit plus, retirée du lanceur (R-032).
- Demandes : 11 fermées après des tranchages réels avec Ardor et Aeolis, R-051 ouverte (G-code hors des courses accepté).

Demande : « ferme les 11 demandes après le tranchage réel, et compléter les requêtes pouvant être complétées sans gros chantier ».

**Niveau monté : Add-ins** (2 → 3, Correctif à 0, Builds 633 → 634) : un petit réglage ajouté. **Pas plus haut** : aucune fonction marquante, le moteur savait déjà le faire.

## alpha-0.2.4.5.1.2.0.632 — 2026-12-31

Explosion sans base quand une bobine explose en l’air (ADR 0017), abattue par l’Assistant ou tombée du plateau en restant visible : une boule de feu autour du point d’impact, ceinte de son anneau de vapeur, dont la fumée se dissipe en suspension, au lieu d’un champignon avec son pied et ses braises au sol. Les explosions aux bords de la fenêtre sont inchangées. Demande : « Créer une version sans base des explosions volumétriques pour quand une bobine explose en l’air ».

**Niveau monté : Add-ins** (1 → 2, Correctif remis à 0, Builds 631 → 632) : une variante d’un effet existant. **Pas plus haut** : ni espace, ni fonction marquante, l’explosion existait déjà.

## alpha-0.2.4.5.1.1.1.631 — 2026-12-31

Aucun changement de code : application de bureau Electron lancée avec le serveur Vite. Demande : « Lancer Apex ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.5.1.1.1.630 — 2026-12-31

Aucun changement de code : lecture des demandes ouvertes de `apex/integration/REQUESTS.md` et comparaison avec le code des deux dépôts. Demande : « Quelles requêtes reste-t-il? ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : simple lecture, rien de corrigé ni d’ajouté.

## alpha-0.2.4.5.1.1.1.629 — 2026-12-31

Aucun changement de code : clonage des dépôts, installation, compilation des modules natifs, lancement et relance d’Apex, puis session désignée session interface et lecture de `CLAUDE.md`. `apex/VERSION`, vide depuis `apex` @ d34922e, est rempli de nouveau. Demande : « relancer », puis « Définir cette session comme la session interface et lire le CLAUDE.md de l’interface ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction.

## alpha-0.2.4.5.1.1.1.628 — 2026-12-30

Aucun changement de code : commit et push du travail resté non commité (moteur Python embarqué dans l’application Windows alpha, voix de l’installateur, versions 617 à 627). Demande : « Commit et push tout ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.1.627 — 2026-12-30

Aucun changement de code : application de bureau Electron relancée sur le serveur Vite (port 8936). Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.1.626 — 2026-12-30

Sons de l’installateur `intro-music.m4a` et `startup-synthwave.mp3` ajoutés au dépôt : l’utilisateur confirme avoir le droit de les diffuser. Aucun code modifié. Demande : « J’ai le droit de diffuser ces sons. Push-les ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.1.625 — 2026-12-30

Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron relancés. Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.1.624 — 2026-12-30

Installateur, corrigé : en machine virtuelle (WebGL perdu), un bloc blanc avec une icône cassée couvrait le haut à gauche de la fenêtre. Le canevas du fond animé est maintenant retiré et le fond uni reste. Reproduit puis vérifié par capture. Demande : « aucune des solutions ne marche ».

**Niveau monté : Correctif** (bug corrigé, Builds +1). **Pas plus haut** : rien de nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.0.623 — 2026-12-30

Commande de lancement avec WebGL logiciel réécrite pour le Bureau du Bac à sable. Aucun code modifié. Demande : « réécrire la commande pour : … ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.0.622 — 2026-12-30

Fichier de configuration du Bac à sable avec carte graphique partagée (installer/release/Sandbox-avec-GPU.wsb). Aucun code de l’application modifié. Demande : « faire en sorte que WebGL marche sur la boîte de sable ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.0.621 — 2026-12-30

Explication : comportement sur les PC sans carte graphique dédiée. Aucun code modifié. Demande : « pour les PCs portables ou qui n’ont pas de GPU ? ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.0.620 — 2026-12-30

Installateur relancé avec débogage local pour reproduire le rectangle blanc. Aucun code modifié. Demande : « Je peux le reproduire sur ce PC ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.0.619 — 2026-12-30

Diagnostic du rectangle blanc vu dans le Bac à sable Windows. Aucun code modifié. Demande : « C’était sur machine virtuelle Bac à sable Windows ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.1.0.618 — 2026-12-30

Installateur : trois synthèses vocales fournies par l’utilisateur, lues une fois chacune (accueil, choix des raccourcis, installation en cours) ; la musique baisse pendant la voix. Non écoutées par l’IA. Demande : « lire ces trois sons à leurs emplacements respectifs ».

**Niveau monté : Add-ins** (sons ajoutés, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.1.0.0.617 — 2026-12-30

Le moteur de tranchage est embarqué dans l’application Windows alpha (Python 3.14.7 embarqué, `scripts/package-engine-win.cjs`, ADR 0009) et dans l’installateur. Vérifié : un cube de 10 mm est tranché par le moteur empaqueté seul. L’application livrée démarre en préversion (bandeaux rouges, mode dev désactivé). Demande : « inclure le moteur de calcul, c’est un alpha ; définir le lancement du soft avec le cadre rouge ».

**Niveau monté : Mineur** (l’application installée sait désormais trancher ; add-ins et correctif à 0, Builds +1). **Pas plus haut** : aucun espace ni moteur nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.10.0.616 — 2026-12-30

Journaux de conversation (`claude_context/`) retirés de tout l’historique du dépôt public, cinq branches réécrites ; le dossier est désormais ignoré par git. Les identifiants des commits postérieurs au 30 septembre ont changé : ceux cités plus bas dans ce fichier ne correspondent plus. Travail de l’installateur (605 à 615) commité, sauf deux sons aux droits non vérifiés (`intro-music.m4a`, `startup-synthwave.mp3`). Aucun code modifié. Demande : « Oui s’il te plaît, ensuite push le moteur et l’interface ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.10.0.615 — 2026-12-30

Installateur : les écrans Interface, Non-planaire et Modélisation sont supprimés (il reste le dossier et les raccourcis), avec leur code, leurs styles et leurs sons ; le décor « FitGirl » inactif n’est plus embarqué. Premier EXE de l’installateur contenant le slicer (sans le moteur de tranchage). Demande : « supprimer les différentes options… empaqueter l’UX et l’interface dans l’installateur et donner l’EXE ».

**Niveau monté : Add-ins** (parcours simplifié et empaquetage, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.9.0.614 — 2026-12-30

Installateur aux couleurs d’Apex : le cyan disparaît ; orange `#f59e0b` pour la seule mise en avant (bouton principal, choix, case cochée, progression), titres et logo blancs, pastilles « Coming soon » neutres, fond de repli bleu-noir et ambre sombre. Demande : « mettre l’installateur aux couleurs d’Apex ».

**Niveau monté : Add-ins** (habillage, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.8.0.613 — 2026-12-30

Suivi du lancement de l’installateur modifié. Aucun code modifié. Fin de la tâche de fond.

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.8.0.612 — 2026-12-30

Suivi du lancement de l’installateur modifié. Aucun code modifié. Fin de la tâche de fond.

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.8.0.611 — 2026-12-30

Installateur : le bouton ⟲ (rejouer les animations) est remplacé par un bouton « Mute sound » qui coupe tous les sons de la fenêtre (la touche R rejoue toujours). Demande : « remplacer le bouton Actualiser par un bouton Couper le son ».

**Niveau monté : Add-ins** (nouveau bouton, Builds +1). **Pas plus haut** : aucune fonction majeure. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.7.0.610 — 2026-12-30

Suivi du lancement de l’installateur modifié. Aucun code modifié. Fin de la tâche de fond.

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.7.0.609 — 2026-12-30

Installateur : la musique de fond démarre 1,8 s avant l’apparition de l’écran « Welcome » (boutons, champ de texte), et non plus en même temps. Demande : « lire la musique de fond 1,8 s avant l’ouverture ».

**Niveau monté : Add-ins** (réglage d’un enchaînement sonore, Builds +1). **Pas plus haut** : aucune fonction nouvelle ni défaut. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.6.0.608 — 2026-12-30

Suivi du lancement de l’installateur modifié. Aucun code modifié. Fin de la tâche de fond.

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.6.0.607 — 2026-12-30

Installateur : le grand logo de chargement est le nouveau logo Apex, animé ; il reste 3,2 s avec le nouveau son de démarrage (`startup-synthwave.mp3`, fourni par l’utilisateur), qui remplace `prestart.mp3` (supprimé). Flou du verre : rayon 10 → 30. Non vu ni écouté par l’IA. Demande : « lire le son de démarrage à l’affichage du logo Apex en grand, remplacer le logo par le nouveau et son animation, flou plus prononcé ».

**Niveau monté : Add-ins** (animation, son et réglage visuels, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.5.0.606 — 2026-12-30

Suivi du lancement de l’installateur avec la nouvelle musique. Aucun code modifié. Suite de la demande « lire ce son après le logo de démarrage » (fin de la tâche de fond).

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.5.0.605 — 2026-12-30

Installateur : une musique (`installer/src/sounds/intro-music.m4a`, fournie par l’utilisateur) démarre après l’animation du logo de démarrage ; le son d’intro s’efface en fondu (1,5 s). Elle ne retarde pas la fermeture. Non écouté dans l’application. Demande : « lire ce son après le logo de démarrage ».

**Niveau monté : Add-ins** (un son ajouté, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.3.604 — 2026-12-30

Aucun changement de code : commit et push de tout le travail de l’interface resté non commité (versions 480 à 603, contrats 21 à 33 du moteur). Le commit `aa4ea29` porte le numéro 602 dans son titre, son contenu est la version 603. Demande : « commit et push tout ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.3.603 — 2026-12-30

Vérification de l’installateur relancé après la réponse « Yes ». Aucun code modifié. Suite de la demande « Relancer » (fin de la tâche de fond).

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.3.602 — 2026-12-30

Relance de l’installateur en développement (`installer/`). Aucun code modifié. Demande : « Relancer ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.3.601 — 2026-12-30

Interface au contrat 33 du moteur (elle était au 32) : schéma et types resynchronisés. Aucun champ ajouté ni retiré ; seul le G-code produit change (petites parties qui commençaient encore dans le vide). Sans cela le moteur refusait les tranchages de l’interface. Demande : « Reste aussi de petites zones en l’air ».

**Niveau monté : Correctif** (rétablit le tranchage, Builds +1). **Pas plus haut** : aucune fonction nouvelle dans l’interface. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.2.600 — 2026-12-30

Interface au contrat 32 du moteur (elle était au 31) : schéma et types resynchronisés. Nouveaux champs `field_solver.planar.float_depth`, `layers.split_folded` et `skin.final_trims`, non exposés, rien à envoyer. Sans cela le moteur refusait les tranchages de l’interface. Demande : « S’il te plaît » (passer l’interface au contrat 32).

**Niveau monté : Correctif** (rétablit le tranchage, Builds +1). **Pas plus haut** : aucune fonction nouvelle dans l’interface. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.1.599 — 2026-12-29

Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron relancés. Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.1.598 — 2026-12-29

Interface au contrat 31 du moteur (elle était au 30) : schéma et types resynchronisés. Nouveaux champs `field_solver.planar.hang_drop`, `field_solver.planar.conform.max_fill_error` et `tetranet_max_cell_ratio`, non exposés, rien à envoyer. Sans cela le moteur refusait les tranchages de l’interface. Corrigé aussi : pour un échantillon de champ plat, la grille de recherche des flèches de chaleur montait à 1,6 milliard de cellules (6 Go) ; leur nombre est borné. Demande : « Oui » (passer l’interface au contrat 31).

**Niveau monté : Correctif** (rétablit le tranchage, Builds +1). **Pas plus haut** : aucune fonction nouvelle dans l’interface. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.4.0.597 — 2026-12-29

Assistant sorti de sa bulle : les points des réacteurs sortent directement de ceux de la sphère, à la sortie comme à la rentrée (du sommet vers la tuyère), en prenant leur taille et leur couleur en route ; la flamme attend la tuyère. La sphère passe de 352 à 704 points (un peu plus fins), et la sortie et la rentrée durent environ 1 s au lieu de 0,6 s. Demande : « améliorer les animations de sortie et d’entrée des réacteurs, pour que leurs points sortent directement de ceux de l’Assistant ».

**Niveau monté : Add-ins** (animation enrichie, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.3.0.596 — 2026-12-29

Lancement de l’installateur en développement (`installer/`, `node run-electron.cjs`). Aucun code modifié. Demande : « lancer l’Installateur ».

**Niveau monté : Builds** (niveau par défaut d’un message). **Pas plus haut** : aucune correction ni fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.3.0.595 — 2026-12-29

Tout ce qui n’est pas encore disponible est hachuré en gris (boutons, menus, réglages sans effet, motifs, modes de tranchage, outils de modélisation, profils d’imprimante inactifs, touches du plateau), dans les trois interfaces. Repère unique : `data-apex-soon`. Ne sont pas hachurés : les commandes désactivées seulement dans le contexte du moment (rien à annuler, aucun modèle…) ni celles « sans objet » pour la machine. Demande : « Accentuer tous les éléments encore indisponibles en les hachurant en gris ».

**Niveau monté : Add-ins** (nouveau repère visuel, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.6.594 — 2026-12-29

Assistant : pendant le tranchage, il n’est plus comprimé (ses boutons devenaient minuscules). Il se range à gauche de la boîte de progression en gardant sa taille ; il ne se réduit plus que si la fenêtre est trop étroite pour les deux. Demande : « la boîte de l’assistant est comprimée et les icônes deviennent trop petites ».

**Niveau monté : Correctif** (affichage défectueux, Builds +1). **Pas plus haut** : aucun élément ni fonction nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.5.593 — 2026-12-29

Interface au contrat 30 du moteur (elle était au 27) : schéma et vecteurs resynchronisés. Contrats 28 à 30 : nouveaux champs `field_solver.planar.through_matter`, `skin.whole_share` et `skin.retry_below`, non exposés, rien à envoyer ; `skin.head_sample_spacing` passe de 5 à 2 mm par défaut ; le lissage porte l’étiquette `;TYPE:Nonplanar top solid infill`, déjà connue. Nouvel avertissement du moteur `skin_zones_untraced` (zones de lissage rendues aux couches) affiché en français. Sans cela le moteur refusait les tranchages de l’interface. Demande : « Oui, passe l'interface au contrat 30 ».

**Niveau monté : Correctif** (rétablit le tranchage, Builds +1). **Pas plus haut** : aucune fonction nouvelle dans l’interface. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.4.592 — 2026-12-29

L’avertissement de découpe n’est plus un panneau à part : la fenêtre de l’Assistant s’agrandit vers le haut et le porte, avec le fond et les boutons de ses commandes. Vu au banc d’essai des deux côtés. Demande : « Assortir les couleurs et intégrer ça dans une extension de la fenêtre de l’Assistant ».

**Niveau monté : Correctif** (présentation reprise). **Pas plus haut** : aucun élément ni fonction nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.3.591 — 2026-12-29

Panneau d’avertissement de l’Assistant refait aux couleurs d’Apex (verre, arrondis et boutons des autres panneaux, orange seul) avec une animation d’affichage tête haute : trait de lumière qui se déplie depuis l’Assistant, comète sur le bord, reflet, anneaux tournants, compteur de facettes et jauge du dépassement. Vu au banc d’essai. Demande : « L’animation doit être futuriste, l’UI doit être assortie au reste du logiciel. »

**Niveau monté : Correctif** (le panneau ne répondait pas à la demande). **Pas plus haut** : aucun élément ni fonction nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.2.590 — 2026-12-29

Assistant : l’écoute utilise « large-v3-turbo » sur toutes les machines (8 bits sur les cartes de moins de 8 Go ou d’avant Turing), « small » n’est plus choisi ; Whisper reçoit aussi le vocabulaire d’Apex (avec « small » : ordres compris 21 → 26 sur 32 sur enregistrements de synthèse). Sur GTX 1050 Ti, la tenue en mémoire et la vitesse ne sont pas encore mesurées. Demande : « je ne veux jamais du modèle qui est exécuté sur ma 1050 Ti ».

**Niveau monté : Correctif** (écoute trop peu fiable). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.1.589 — 2026-12-29

Assistant : l’écoute passe au modèle Whisper « large-v3-turbo » dès les cartes de 8 Go de génération Pascal (GTX 1070, 1080…), et non plus à partir de la RTX 2080 ; poids en 8 bits avant Turing. Les cartes de 4 Go gardent « small ». Non essayé sur une GTX 1080. Demandes : « la compréhension whisper semble assez erronée » ; « abaisser la limite ».

**Niveau monté : Correctif** (écoute inutilisable sur GTX 1080). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.2.0.588 — 2026-12-29

Assistant et découpe : quand c’est lui qui la lance sur un plateau au-dessus du seuil de sécurité, un petit panneau façon affichage tête haute apparaît à côté de lui (à la place de la grande fenêtre), et il demande « … êtes-vous sûr de vouloir continuer? » ; « oui » (même « Oui, il continue ») lance, « non » annule. Il sait ouvrir la boîte d’import (« importez un modèle », « ouvre la boîte d’import ») au lieu de prétendre l’avoir fait. Vu au banc d’essai pour le panneau ; voix et boîte d’import non essayées dans l’application. Demandes : avertissement et question de l’Assistant ; « en petit, animations façon Iron Man » ; « l’assistant devrait aussi pouvoir confirmer » ; « ouvrir la boîte d’import ».

**Niveau monté : Add-ins** (petit panneau et un ordre vocal de plus). **Pas plus haut** : aucun espace, outil ni moteur nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.4.587 — 2026-12-29

Deux corrections de l’aperçu, sur accès temporaire donné à la session du moteur. Demande : « Corrige ça dans l’interface. Peut-on aussi corriger le shader ? ».

- **Contours en l’air** : la détection, prévue pour le PrusaSlicer à couches non planaires, ne s’applique plus aux G-code Apex. Leurs parois penchées s’appuient dans l’axe de la buse, pas à la verticale : si le lissage était marqué « Finition non-planaire extérieure », trois contours du Benchy passaient en rouge.
- **Shader de la chaleur** : chaque flèche est ancrée à un point de la surface et suit le champ du moteur en ce point (`utils/heatArrows.ts`). Avant, la direction n’était lue qu’aux sommets du STL et le motif se tordait entre eux. Flèches à plus de 20° du champ exact : Benchy 4,9 → 1,1 %, `death` 12,9 → 1,8 %, `real_overhang` 3,4 → 0 %. Préparation : 1,2 s sur le Benchy basse résolution, 3,4 s (au lieu de 1,4) sur un STL de 229 000 triangles. Vérifié dans Babylon (Chrome sans fenêtre), pas dans l’application.

**Niveau monté : Correctif** (deux défauts d’affichage corrigés). **Pas plus haut** : aucune fonction ni élément nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.3.586 — 2026-12-29

Aucun changement de code : application de bureau Electron relancée sur le serveur Vite (port 8936). Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.3.585 — 2026-12-29

Zoom molette en perspective : la caméra ne s’arrête plus au point qu’elle visait (souvent loin devant la pièce après une orbite). Le zoom porte sur ce qui est sous le curseur (modèle, tracé G-code, plateau) et s’arrête à 1,5 mm de la surface. Demande : « La limite de zoom est trop restrictive, l’abaisser dans l’espace 3D ». Non vérifié à l’écran.

**Niveau monté : Correctif** (butée gênante corrigée). **Pas plus haut** : aucune fonction ni élément nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.2.584 — 2026-12-29

Aucun changement de code. Message : « parfait ! » (le rideau est validé par l’utilisateur).

**Niveau monté : Builds** (réponse sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.2.583 — 2026-12-29

Aucun changement de code : application de bureau Electron lancée. Demande : « lance Apex ».

**Niveau monté : Builds** (lancement, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.2.582 — 2026-12-29

Rideau d’attente (processus séparé) : identique au pixel près à l’ancien. Il dessine ses tuiles avec le même code que le rideau de la page (`electron/veil/tiles.mjs`), sur le même canevas, avec le texte au même endroit et dans la même police. Mesuré sur la zone couverte en 1920 × 1032, rideau posé, barre animée exclue : 0 pixel différent sur 1 704 960. Demande : « Compare l’ancien avec le nouveau sur une planche, puis fais en sorte que le nouveau ressemble à l’ancien au pixel près ».

**Niveau monté : Correctif** (écart d’apparence corrigé). **Pas plus haut** : aucune fonction ni élément nouveau, le processus séparé reste le même. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.1.581 — 2026-12-29

Rideau d’attente (processus séparé) : il retrouve son apparence. Chaque tuile montrait le coin clair du dégradé (carrés visibles, transparence), et la fenêtre du rideau montait sur la barre des espaces et descendait sur le bandeau du bas. Demande : « faire en sorte qu’il ait la même apparence qu’avant sans enlever le process séparé ».

**Niveau monté : Correctif** (bug d’affichage corrigé). **Pas plus haut** : aucune fonction ni élément nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.0.580 — 2026-12-29

Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron relancés. Demande : « relancer ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.1.0.579 — 2026-12-29

Prévisualisation : le type de ligne « Surface supérieure non planaire » est renommé « Finition non-planaire extérieure ». Demande : « Renommer les "Surfaces supérieures non-planaires" en "Finition non-planaire extérieure" ».

**Niveau monté : Add-ins** (petit changement de libellé demandé). **Pas plus haut** : aucun bug corrigé, aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.5.0.0.0.578 — 2026-12-28

Application de bureau : le rideau d’attente tourne dans son propre processus, avec son propre processus GPU et des limites strictes (ADR 0016) ; il est tué et relancé s’il les dépasse, et le rideau de la page prend le relais s’il n’est pas disponible. Vérifié par `pnpm check:curtain` : 3 s de blocage de l’interface, 17 ms au plus entre deux images. Demande : « des freezes du rideau… limites strictes pour que le rideau ne plante JAMAIS en tant que processus séparé ».

**Niveau monté : Moyen** (le rideau change d’architecture : un nouveau processus). **Pas plus haut** : aucune fonction, aucun espace ni moteur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.6.1.0.577 — 2026-12-28

Écran de démarrage : la sphère d’anneaux est remplacée par la sphère de l’Assistant, en blanc (état au repos), à la même place, débordant de la carte. La bibliothèque `thinking-orbs` (MIT) est regroupée dans `electron/splash-orb.vendor.js` (`pnpm splash:orb`) ; l’ancienne page est rangée dans `research/splash/`. Demande : « Remplace seulement la sphère d’anneaux par la sphère blanche de l’Assistant ».

**Niveau monté : Add-ins** (un élément visuel remplacé). **Pas plus haut** : aucun bug corrigé, aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.6.0.0.576 — 2026-12-28

Assistant en promenade : suivi de la souris refait (50 ms de retard au lieu de 166, inclinaison sans tremblement, plus d’image lente à la sortie, il ne file plus hors de la fenêtre au lâcher) ; un gros point clair montre où il regarde ; le rayon du scanner part de ce regard, s’arrête sur le contour réel du modèle et en ramène des points de couleur. Demandes : « Réviser les animations de suivi de souris de l’Assistant, qui semblent erronées et saccadées », « faire un effort sur le rayon du scanner », « ajouter un plus gros point […] tourné vers là où il regarde ».

**Niveau monté : Mineur** (le regard est nouveau, le rayon est refait ; le suivi corrigé seul aurait été un Correctif). **Pas plus haut** : même Assistant, aucun espace ni outil nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.5.1.0.575 — 2026-12-28

Pièce hors du plateau : « Peut-être plus tard » fait glisser la boîte en bas à droite de la vue 3D, le flou se résorbe et il ne reste que le titre et « Recentrer ». Ctrl+Z annule le recentrage (la carte revient), Ctrl+Y le rétablit. Le rideau d’un gros fichier affiche « Recentrage du G-code ». Essayé dans le navigateur sur un G-code d’essai. Demandes : « “Peut-être plus tard” et la boîte qui se déplace ici », « un Ctrl-Z annule le recentrage dans tous les cas », « remplace le rideau APEX CHARGEMENT par APEX RECENTRAGE DU G-CODE ».

**Niveau monté : Add-ins** (bouton, carte rangée et annulation ajoutés à la proposition existante). **Pas plus haut** : aucune fonction, aucun espace ni moteur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.5.0.0.574 — 2026-12-28

Aucun changement de code : étude du remplacement de la sphère d’anneaux (ou de toute la carte) de l’écran de démarrage par la sphère de l’Assistant en blanc, en attente du choix de l’utilisateur. Demande : « Pourquoi ne pas utiliser la sphère de l’Assistant, en blanc, à la place du splash ? ».

**Niveau monté : Builds** (question, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.5.0.0.573 — 2026-12-28

Aucun changement de code : application de bureau Electron relancée sur le serveur Vite (port 8936) après sa fermeture. Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.5.0.0.572 — 2026-12-28

Explosion des bobines : réglages choisis par l’utilisateur (poussée 0,6, feu 1, dissipation à 7,95 s en 8,2 s, anneau 1,15, finesse 1), taille réduite à 0,7, et interface déformée en direct (elle continue de vivre là où elle se tord, au lieu d’une photo figée). Corrigés : le freeze à l’allumage (image de 50 à 80 ms ramenée à 3 à 5 ms) et le scintillement de la fumée au sol qu’amenaient ces réglages. Demandes : « Utiliser ces paramètres pour l’explosion volumétrique », « Activer aussi le rendu en direct pour éviter les freezes aux endroits de déformation », « Réduire la taille des explosions (x0.7) ».

**Niveau monté : Mineur** (capacité nouvelle : déformation en direct ; nouveaux réglages). **Pas plus haut** : même effet, aucun espace ni outil nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.4.0.0.571 — 2026-12-28

Prévisualisation : au chargement d’un G-code dont l’impression sort du plateau, une boîte propose de la recentrer. Les trajectoires et le texte du G-code sont translatés en X et Y (cartésien et XYZAB) ; la purge et les scripts de début et de fin ne bougent pas, et le fichier sur disque n’est écrit qu’à l’enregistrement. Un G-code polaire 4 axes est signalé mais jamais réécrit. Demande : « détection de ces cas et proposition de recentrage des trajectoires et du code G au milieu du plateau ».

**Niveau monté : Mineur** (nouvelle capacité de la Prévisualisation). **Pas plus haut** : aucun espace, outil ni moteur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.3.1.0.570 — 2026-12-28

Prévisualisation : le type de ligne « Surface supérieure non planaire » est coloré en gris (#9E9E9E) au lieu de marron, dans le tracé, la légende et la feuille d’aperçu. Demande : « Toujours colorer les "Surfaces supérieures non-planaires" en gris ».

**Niveau monté : Add-ins** (petit changement d’apparence demandé). **Pas plus haut** : aucune fonction, aucun outil ni moteur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.3.0.0.569 — 2026-12-28

Explosion des bobines refaite d’après la simulation physique fournie par l’utilisateur (ADR 0015) : l’interface est tirée en ligne droite vers le bord, puis un champignon de feu, de fumée grise et de vapeur s’élève, laisse retomber sa suie et se dissipe en 11,5 s. Fonctionne aux quatre bords, dans les coins et en pleine fenêtre (tir de l’Assistant). Réglages adoucis là où la limite d’éclairs l’imposait : 2 éclairs par seconde au pire. 58 à 59 images par seconde pendant l’effet sur GTX 1050 Ti. Demande : « trou-de-ver-simulation.zip : refonte des explosions volumétriques ».

**Niveau monté : Mineur** (refonte notable d’une fonction existante). **Pas plus haut** : aucun espace, outil ni moteur de tranchage nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.2.1.0.568 — 2026-12-28

Aucun changement de code : application de bureau Electron relancée sur le serveur Vite (port 8936) après sa fermeture. Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.2.1.0.567 — 2026-12-28

Assistant : une demande que les règles ne reconnaissent pas est traduite par le modèle en outils, proposée (« Voulez-vous que je… ? ») et exécutée seulement sur un « oui ». Les ordres enchaînés (« retourne-le puis découpe ») s’exécutent l’un après l’autre. « Existe-t-il un réglage qui… ? » nomme le réglage du moteur le plus proche, avec son texte d’aide, et propose d’ouvrir les Paramètres. « Annulez l’opération » et « ramène la pièce au centre » sont reconnus ; la phrase « je n’ai pas compris » est supprimée. Mesuré sans entraînement, sur le processeur : choix des outils 15/28 (1,7 milliard) et 22/28 (4 milliards) ; réglages 13/16 et 14/16. Demandes : « ce serait vraiment bien qu’il ait des outils », « des trucs plus compliqués », « un réglage au fin fond de l’appli », « je ne veux pas de “je n’ai pas compris” ».

**Niveau monté : Mineur** (nouvelle capacité de l’Assistant : propositions du modèle et recherche de réglage). **Pas plus haut** : même Assistant, mêmes outils, aucun espace ni moteur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.1.2.0.566 — 2026-12-28

Question, sans changement du logiciel : « Finetuner le modèle réglerait-il les appels d’outils erronés ? »

**Niveau monté : Builds** (réponse à une question). **Pas plus haut** : rien n’est modifié. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.1.2.0.565 — 2026-12-28

Question, sans changement du logiciel : « Mais le modèle lui-même ne peut pas utiliser d’outils ? »

**Niveau monté : Builds** (réponse à une question). **Pas plus haut** : rien n’est modifié. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.1.2.0.564 — 2026-12-28

Assistant : réponses courtes par défaut (30 mots au plus), plus longues seulement sur demande d’explication détaillée (mesuré sur le vrai modèle : réponses courtes obtenues ; les réponses détaillées restent à deux ou trois phrases). Les ordres au vouvoiement et avec « posé sur le plateau » sont reconnus ; « retournez le modèle » fait un demi-tour autour de X ; « sélectionnez la pièce » la sélectionne (avec plusieurs modèles, il demande de cliquer) ; un ordre non compris est annoncé comme tel au lieu d’être répété par le modèle. Demandes : « des réponses courtes sauf si l’utilisateur demande une explication détaillée » ; « Rien ne s’est passé ».

**Niveau monté : Add-ins** (nouvel ordre « retourner » et petite consigne de longueur, avec une correction des ordres ignorés). **Pas plus haut** : aucune fonction ni outil majeur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.4.1.1.0.563 — 2026-12-28

L’Assistant agit sur le logiciel, avec dix outils : découper le plateau, changer d’espace, disposer, annuler, rétablir, tout sélectionner, tourner, déplacer, redimensionner et changer de vue. Les ordres sont reconnus par des règles (le modèle de texte n’exécute rien), « vers moi » ou « à gauche » sont calculés d’après la caméra, et la phrase dite vient du compte rendu de ce qui a été fait. Valeur manquante : il la demande. Essayé dans l’interface avec un modèle réel sur le plateau et, pour la reconnaissance, avec le vrai service. Demandes : « appliquer une dizaine d’outils dont lancer le tranchage » ; essai des ordres abstraits.

**Niveau monté : Moyen** (l’Assistant passe de renseigner à agir). **Pas plus haut** : aucun espace ni moteur nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.1.2.1.562 — 2026-12-28

Essai jetable, sans effet sur Apex : 16 ordres de géométrie traduits en outils par le modèle réel (1,7B : 9/16 ; 4B : 12/16). Demande : « Essayer de lui demander des choses abstraites ».

**Niveau monté : Builds** (essai). **Pas plus haut** : aucun changement du logiciel. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.1.2.1.561 — 2026-12-28

Assistant : le modèle n’écrit plus de texte en complément, il y inventait des faits ; seule la réponse dite reste, affichée à l’écran. Test ajouté, 12 questions reposées au modèle réel. Demandes : « supprime le texte en complément » ; « peut-on lui donner accès à des outils ? » (réponse sans code).

**Niveau monté : Correctif** (supprime des réponses écrites fausses). **Pas plus haut** : rien de nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.1.2.0.560 — 2026-12-28

Aucun changement de code : images de l’explosion volumétrique relues, tests, types, limites et contrôle des éclairs relancés après son dernier réglage, puis bilan. Demande d’origine : l’explosion volumétrique et son trou de ver, reprise par « continuer ».

**Niveau monté : Builds** (vérification et bilan, sans code). **Pas plus haut** : rien corrigé ni ajouté dans ce message. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.1.2.0.559 — 2026-12-28

Assistant : première fiche de connaissances sur Apex (`research/assistant/knowledge/apex.md`) : espaces, import, outils, raccourcis, découpage et export, réglages, et ce qui n’est pas encore disponible. Un test vérifie que les touches citées existent dans Apex et que la base reste courte. Essai avec le modèle réel sur 12 questions : réponses parlées justes pour l’essentiel ; le complément écrit invente encore parfois. Demande : « commencer par ça ».

**Niveau monté : Add-ins** (l’Assistant sait répondre sur Apex). **Pas plus haut** : aucun espace ni fonction de tranchage nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.1.1.0.558 — 2026-12-28

Thème Apex x Orca : l'onglet Accueil (le logo) passe de la rangée des menus à celle des onglets, devant « Préparation », avec le même trait orange. Sous 1100 px de large, les onglets se resserrent pour que tout tienne. Demande : « Déplacer l'onglet Accueil dans la barre inférieure ».

**Niveau monté : Add-ins** (un bouton déplacé). **Pas plus haut** : aucune fonction nouvelle ; pas Correctif : aucun défaut corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.1.0.0.557 — 2026-12-28

L'explosion d'une bobine jetée hors de l'AMS est refaite en volume, et un trou de ver la précède (ADR 0013) :

- Trou de ver de 0,6 s : l'interface autour du point d'impact se tord, s'étire et s'engouffre dans la gorge avec la bobine. C'est une image de la fenêtre, gardée en mémoire le temps de l'effet ; les vrais éléments ne bougent pas et restent cliquables. Dans un navigateur, l'explosion vient sans lui.
- Explosion calculée en volume (feu, fumée éclairée de l'intérieur, éclats, fils de filament), aux couleurs vives tirées de celle de la bobine et différente à chaque fois.
- Deux explosions s'allument à 1,2 s d'écart au moins, pour rester sous la limite des éclairs ; `pnpm check:photosensitivity` contrôle le nouveau moteur, sur l'interface réelle et à plusieurs explosions.
- Coût mesuré sur une GTX 1050 Ti : 3,1 ms par image au plus.

Demande : « améliorer l'explosion avec des couleurs plus vibrantes et une explosion volumétrique », « avant l'explosion un effet de distorsion qui attire les éléments autour du point d'impact comme un trou de ver ».

**Niveau monté : Mineur** (amélioration notable d'une fonction existante, avec un effet nouveau, le trou de ver). **Pas plus haut** : pas de fonction importante ni d'espace nouveau. **Pas plus bas** : c'est plus qu'un petit ajout, le moteur de l'effet est nouveau. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.3.0.0.0.556 — 2026-12-28

Nouvel Accueil « Frise », assorti au reste de l'interface et commun aux deux thèmes (ADR 0014) :

- Identité à gauche, projet choisi en grand au centre (il tourne en glissant), projets récents dans une frise en bas, « Merci à eux » à droite. Mêmes bords, au pixel, que la Prévisualisation. Un clic montre, « Ouvrir », Entrée ou un double-clic ouvre.
- Clavier (flèches, Début, Fin, Entrée, Espace), appui long au doigt, cibles de 44 px en Apex Printbed.
- Images dessinées hors du fil de l'interface : un projet d'un million de triangles s'affiche en 1,5 s sans la bloquer.
- Raccourcis, licence et bibliothèque de sons passent à la même présentation. L'ancien Accueil est supprimé.
- Corrigé : la feuille de droite (Prévisualisation comprise) passait sous la bande quand la barre de titre et le bandeau du GPU étaient affichés ; le logo d'ouverture se posait 32 px trop bas dans l'application de bureau.

Demande : assortir la maquette « Frise » à l'interface puis l'implémenter à la place de l'Accueil, puis « continuer ».

**Niveau monté : Moyen** (un écran entier refait, avec de nouvelles façons de s'en servir). **Pas Majeur** : ni nouvel espace, ni nouveau moteur. **Pas Mineur** : plus qu'une fonction isolée. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.1.0.555 — 2026-12-28

Serveur de développement servant une version vide de `LicenseDialog.tsx` : Vite et l'application redémarrés, aucun changement de code. Demande : « encore ».

**Niveau monté : Builds** (relance). **Pas plus haut** : aucun défaut du code corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.1.0.554 — 2026-12-28

Question : ce que l’Assistant sait faire aujourd’hui (réponse sans code).

**Niveau monté : Builds** (question). **Pas plus haut** : rien ajouté ni corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.1.0.553 — 2026-12-28

Aucun changement de code : reprise de l’agent chargé de l’explosion volumétrique et du trou de ver, arrêté par la limite d’utilisation. Demande : « continuer ».

**Niveau monté : Builds** (relance d’un travail, sans code). **Pas plus haut** : rien corrigé ni ajouté dans ce message. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.1.0.552 — 2026-12-28

Aucun changement de code : lecture de `CLAUDE.md` puis lancement d'Apex en mode développement Electron.
Demande : « Lire CLAUDE.md et lancer Apex ».

**Niveau monté : Builds** (lecture et lancement). **Pas plus haut** : aucune fonctionnalité ajoutée ni correction de bug.
`apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt partagé absent).

## alpha-0.2.4.2.3.1.0.551 — 2026-12-28

Écran blanc : le serveur de développement servait une version vide de `ams/explosion/index.ts` (cache pris pendant une écriture). Vite et l'application redémarrés, aucun changement de code. Demande : « J'ai un écran blanc ».

**Niveau monté : Builds** (relance). **Pas plus haut** : aucun défaut du code corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.1.0.550 — 2026-12-28

Assistant en promenade (ADR 0012), suite :

- Contre une bobine lancée sur lui, un canon à rails fait de points, bien plus gros que lui, lui pousse ; ses deux propulseurs pivotent vers la cible. La bobine passe au ralenti le temps du tir, et le recul le pousse en arrière.
- Les boules de la sphère 3D gardent leur aspect d’origine, sans brillance.
- La bulle de texte et ses boutons suivent en douceur et restent immobiles tant qu’il flotte sur place (ils tremblaient).
- Environ 200 phrases au lieu de quelques dizaines (`explorerPhrases.ts`, `explorerMessages.ts`, 22 ko).

Demandes : « un énorme canon doit germer de l’assistant », « mettre leur brillance à 0 », « le déplacement du texte […] est saccadé », « Le canon de l’Assistant devrait ressembler à ça », « Développer largement la gamme de messages ».

**Niveau monté : Add-ins** (un canon et des phrases ajoutés à une fonction existante ; la bulle saccadée est corrigée au passage). **Pas plus haut** : pas de fonction nouvelle à part entière. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.0.0.549 — 2026-12-28

Aucun changement de code : application de bureau Electron relancée sur le serveur Vite (port 8936) resté actif, après sa fermeture. Demande : « encore ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.0.0.548 — 2026-12-28

Aucun changement de code : application de bureau Electron relancée sur le serveur Vite (port 8936) resté actif, après sa fermeture. Demande : « ebcore » (encore).

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.3.0.0.547 — 2026-12-28

L’Assistant sort de sa bulle (ADR 0012) :

- Tirée, sa sphère résiste, étire le verre, puis sort : elle devient un objet 3D à deux propulseurs faits de points fins, dont le dernier cercle tourne à l’accélération.
- Il explore l’interface en parlant, examine les modèles et propose des corrections (Réduire, Disposer, Poser sur le plateau, Lire en pouces, Poser à plat), annulables par Ctrl+Z. Il rentre de lui-même après 20 à 80 s.
- Une bobine lancée sur lui est abattue au laser et explose en vol ; si elle passe au large, il s’écarte.
- Retour dans la bulle d’un seul mouvement, sans à-coup. Sphère recentrée dans sa bulle (3,5 px trop haut, défaut apparu avec cette fonction).

Demandes : « l’assistant sort de sa bulle et devient un objet 3D », « les accélérations doivent se faire progressivement », « la transition de retour à la maison doit être plus fluide », « tirer des petits rayons laser ».

**Niveau monté : Mineur** (fonction nouvelle notable). **Pas plus haut** : aucun espace ni refonte de l’application. Le recentrage est compris, il corrige cette même fonction. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.4.0.546 — 2026-12-28

Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron arrêtés puis relancés. Demande : « rELANCER ».

**Niveau monté : Builds** (relance, sans code). **Pas plus haut** : rien corrigé ni ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.4.0.545 — 2026-12-28

Feuille de route : l’Assistant reste en 1,7B pour tous ; les modèles 4B, 9B et 27B sont inscrits pour plus tard (`docs/ROADMAP_UI.md`). Demande : « on commence avec 1.7 universel et on met les 3 autres en feuille de route ».

**Niveau monté : Builds** (documentation). **Pas plus haut** : aucun changement du logiciel. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.4.0.544 — 2026-12-28

Question : proposer quatre tailles de modèle pour l’Assistant selon la carte, est-ce faisable à maintenir (réponse sans code).

**Niveau monté : Builds** (question). **Pas plus haut** : rien ajouté ni corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.4.0.543 — 2026-12-28

Échange sur la petite taille du modèle de l’Assistant : rappel des mesures déjà faites (aucun code modifié).

**Niveau monté : Builds** (discussion). **Pas plus haut** : rien ajouté ni corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.4.0.542 — 2026-12-28

Question : sur quel modèle tourne l’Assistant (lecture seule, aucun code modifié).

**Niveau monté : Builds** (question). **Pas plus haut** : rien ajouté ni corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.4.0.541 — 2026-12-28

Assistant : une erreur ne blanchit plus tout Apex. En cas de panne (service arrêté, connexion perdue, modèle de texte muet) ou de plantage de son affichage, la sphère devient rouge, le message « L’Assistant a rencontré une erreur. Veuillez patienter pendant la résolution du problème. » s’affiche, puis l’Assistant est rechargé tout seul au bout de 4 s, trois fois au plus ; ensuite un bouton « Réessayer » rend la main. Une conversation pleine ou une erreur de voix ne déclenchent rien. Panne et plantage simulés dans l’interface : rattrapés et rechargés. Demandes : « gérer les erreurs de l’assistant par une sphère qui devient rouge » et « rechargement de l’assistant » ; question sur la lecture d’images (réponse sans code).

**Niveau monté : Add-ins** (gestion des pannes de l’Assistant). **Pas plus haut** : aucun espace ni fonction de tranchage nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.540 — 2026-12-28

Builds : agent lancé sur la requête de l’explosion volumétrique ; aucun code changé à ce stade. Message : « Tu pourrais aussi lancer l’agent toi-même avec cette requête ».

**Niveau monté : Builds seul.** **Pas plus haut** : rien d’ajouté ni de corrigé, le travail de l’agent aura sa propre version. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.539 — 2026-12-28

Requête de l’explosion volumétrique complétée : avant l’explosion, un trou de ver déforme l’interface et l’attire vers le point d’impact (`docs/requetes/explosion-volumetrique.xml`) ; aucun code changé. Message : « J’aimerais aussi dans la requête : avant l’explosion un effet de distorsion […] comme un trou de ver ».

**Niveau monté : Builds seul** (un texte, rien dans l’application). **Pas plus haut** : rien d’ajouté ni de corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.538 — 2026-12-28

Requête XML pour confier à un agent une explosion volumétrique aux couleurs plus vives (`docs/requetes/explosion-volumetrique.xml`) ; aucun code changé. Message : « Pourrais-tu écrire une longue requête XML pour que je l’envoie à un agent […] ? ».

**Niveau monté : Builds seul** (un texte, rien dans l’application). **Pas plus haut** : rien d’ajouté ni de corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.537 — 2026-12-28

Bobine sortie de l’AMS : les 111 messages de l’infobulle sont tirés au hasard dès le premier ; les trois phrases de l’utilisateur ne passent plus en tête. Toujours sans répétition avant la fin de la liste. Demande : « Le faire à partir du début ».

**Niveau monté : Builds seul** (réglage de l’ordre des messages). **Pas plus haut** : ni bug corrigé, ni élément ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.536 — 2026-12-28

Accueil « Frise » : prompt XML pour assortir la maquette au reste de l’interface puis l’implémenter (`research/refonte-accueil/PROMPT_ACCUEIL_FRISE.xml`). Aucun code d’Apex modifié. Demande : « Développer ce prompt pour l'assortir à l'interface et le passer en XML ».

**Niveau monté : Builds seul** (texte hors de l’application). **Pas plus haut** : rien de corrigé ni d’ajouté au logiciel. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.535 — 2026-12-28

Builds : réponse à une question sur l’ordre des messages de la bobine sortie de l’AMS ; aucun code changé. Message : « Les messages sont aléatoires à partir de quand? ».

**Niveau monté : Builds seul.** **Pas plus haut** : rien d’ajouté ni de corrigé. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.534 — 2026-12-28

Écran blanc au refus de l’Assistant : le serveur de développement servait une version intermédiaire de `AudioOrb.tsx`, sans l’import des épines (`stepThorns is not defined`). Fichiers relus, sans changement de code ; refus rejoué dans l’interface sans erreur. Demande : « Quand l’Assistant refuse, l’écran devient blanc et on doit faire un hardreload ».

**Niveau monté : Builds seul** (aucun changement de code). **Pas plus haut** : le code livré était correct, seul le serveur de développement était en retard. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.533 — 2026-12-28

Compétences Claude « apex-style », « apex-composants » et « apex-icones » : le style visuel, les composants (HTML et React) et le jeu d’icônes, tirés du code d’Apex et emballés pour être enregistrés dans le compte de l’utilisateur (`research/competences`, mise à jour par `outils/actualiser.mjs`). Aucun code d’Apex modifié. Demande : « Peux-tu créer des compétences pour enregistrer mon style et mes composants d'interface dans mon compte? ».

**Niveau monté : Builds seul** (fichiers hors de l’application). **Pas plus haut** : rien de corrigé ni d’ajouté au logiciel. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.3.0.532 — 2026-12-28

Assistant : quand l’utilisateur dit « suicide » (ou suicider, suicidaire), le mot est surligné en bleu et la sphère se rassemble en un visage bienveillant, repris en miniature devant la réponse. Lors d’un refus, la sphère reste rose-rouge jusqu’à la fin de la réponse, voix comprise (au moins 1,5 s), et se hérisse d’épines qui tremblent (2,8 battements par seconde par pointe, sous la limite de 3). Demandes : « surligner le mot en bleu et regrouper l’assistant en un émoji bienveillant » ; « quand la sphère devient rouge, elle doit le rester jusqu’à la fin de la réponse » avec des « épines émergeant de la sphère » ; question sur les micromodèles de détection (réponse sans changement de code).

**Niveau monté : Add-ins** (deux petits ajouts visuels à l’Assistant). **Pas plus haut** : aucun espace ni fonction de tranchage nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.2.3.531 — 2026-12-28

Onglets des espaces (thèmes « Apex x Orca » et « Apex Printbed ») : l’onglet choisi est marqué d’un trait orange dessous, sans fond ni contour ; au survol des autres, le trait se déploie depuis le milieu, comme dans l’interface précédente. Demande : « L’onglet couramment sélectionné doit avoir un trait orange en-dessous ».

**Niveau monté : Correctif** (comportement perdu à la refonte, rétabli ; Builds +1). **Pas plus haut** : aucun élément ni fonction ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.2.2.530 — 2026-12-28

Plantage aux parois corrigé dans le moteur : une partie très fine d’une couche, que GEOS rend en plusieurs morceaux, arrêtait le tranchage (« 'MultiPolygon' object has no attribute 'exterior' »). Contrat 27 inchangé. Demande : « applique la correction prévue ».

**Niveau monté : Correctif** (défaut corrigé, Builds +1). **Pas plus haut** : aucune fonction ajoutée.

## alpha-0.2.4.2.2.2.1.529 — 2026-12-28

Accueil : 4 maquettes de refonte à la façon d’Orca Slicer (Portail, Registre, Plateau, Frise), hors application, dans `research/refonte-accueil/index.html`. Aucun code d’Apex modifié. Demande : « Proposer 4 refontes de l’écran d’accueil Apex ».

**Niveau monté : Builds seul** (maquettes de proposition). **Pas plus haut** : rien de corrigé ni d’ajouté au logiciel. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.2.1.528 — 2026-12-28

Assistant : à une phrase de détresse (suicide, envie de mourir, se faire du mal), la réponse est désormais écrite d’avance et donne le 3114, le 15 et le 112 (`research/assistant/distress.py`) ; le modèle de texte n’est plus sollicité et répondait sans aucun numéro. Corrige aussi la croix rouge et la sphère rose qui s’affichaient quand le modèle répondait « c’est illégal » à une personne parlant de suicide. La voix lit « trente et un quatorze ». 62 tests Python (4 nouveaux). Demande : « Dans le cas du suicide, que se passe-t-il? Le modèle reste un petit modèle ».

**Niveau monté : Correctif** (réponse dangereuse et signal de refus à tort). **Pas plus haut** : ni élément d’interface ni fonction d’espace nouveaux. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.2.0.527 — 2026-12-28

Bobine sortie de l’AMS : la phrase sur le MMU reste affichée 6 s au lieu de 4, le temps de la lire ; les 110 autres restent à 4 s (`teaseDurationMs`, 1 test). Demande : « Appliquer un délai de 6 secondes à la phrase sur le MMU ».

**Niveau monté : Builds seul** (réglage d’une durée). **Pas plus haut** : ni bug corrigé, ni élément ajouté. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.2.0.526 — 2026-12-28

- Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron relancés, la session précédente les
  ayant arrêtés. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (525 → 526), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « Relancer ».

## alpha-0.2.4.2.2.2.0.525 — 2026-12-28

Assistant : il refuse les demandes vulgaires, sexuelles, dangereuses ou illégales par « Je ne peux pas vous aider avec cela. » et en prévient le logiciel (nouveau message `refusal`, `research/assistant/COM.md`). La sphère vire alors au rose-rouge pendant environ deux secondes, en une seule vague, et une petite croix rouge remplace la miniature de l'Assistant devant cette réponse. Ce qu'il ne sait pas faire (« Lance le tranchage ») ne déclenche rien. Reconnaissance par règles (`refusals.py`, 6 tests) : le modèle de 1,7 milliard, à qui l'outil était proposé, ne l'a jamais appelé (0 refus signalé sur 4) et, obligé de classer chaque demande, refusait jusqu'à « D'accord. » ; quand il refuse de lui-même en disant que c'est illégal ou dangereux, le refus est signalé aussi. Consigne du modèle inchangée. Contrôlé sur images dans le banc d'essai (`?mock=refusal`) ; pas avec le micro. Demandes : « proposer à l'Assistant un outil qui permet de notifier le logiciel qu'il a refusé une requête », « faire dominer la couleur rose-rouge pendant un instant, et afficher une petite croix », « lors d'un vrai refus, pas juste un truc qu'il n'est pas capable de faire ».

**Justification** : Add-ins : petite fonction ajoutée (refus signalé et son affichage), Correctif remis à zéro ; pas plus haut : aucun espace ni fonction de tranchage ; Builds +1. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.1.0.524 — 2026-12-28

Bobine sortie de l’AMS : l’infobulle a maintenant 111 messages (les 3 de l’utilisateur, toujours en premier, et 108 rédigés à sa demande, tirés au hasard sans répétition), et le message du MMU utilise l’écriture chimique, O₂ et CO₂. Les messages ajoutés font 120 caractères au plus, pour se lire en 4 s ; la ponctuation double ne passe plus seule à la ligne. Textes dans `utils/spoolTeases.ts` (5 tests), sortis d’`amsTooltips.ts`. Vérifié dans le navigateur, non vérifié dans Electron. Demande : « Mettre l’écriture chimique et écrire 111 messages au total ».

**Niveau monté : Add-ins** (petit ajout : des textes de plus dans une infobulle existante ; Correctif reste à 0, Builds +1). **Pas plus haut** : aucune fonction nouvelle. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.2.0.0.523 — 2026-12-28

Builds : fin du rejeu du plateau en échec avec la correction du moteur essayée en mémoire ; aucun code changé. Suite de la demande « regarde le log ».

**Niveau monté : Builds seul.** **Pas plus haut** : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.2.0.0.522 — 2026-12-28

Builds : cause du plantage « MultiPolygon … exterior » trouvée dans le journal (`step6a_strokes._skeleton` du moteur : une forme minuscule que GEOS rend en trois morceaux) ; correction essayée hors du dépôt, aucun code changé. Message : « ça l’a encore fait : regarde le log ».

**Niveau monté : Builds seul.** **Pas plus haut** : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.2.0.0.521 — 2026-12-28

Une bobine peut sortir de l’AMS. Glissée au-delà du boîtier, elle suit la souris par-dessus toute l’interface, avec une infobulle dont le message change toutes les 4 s (les trois phrases de l’utilisateur d’abord, puis quinze autres au hasard, sans répétition). Lâchée ou lancée dehors, elle garde l’élan de la souris :

- **plateau hors d’atteinte** : elle traverse la fenêtre, explose à l’endroit exact où elle en sort, puis regrandit à sa place ;
- **plateau atteignable** : elle devient un objet 3D de même taille, même orientation et mêmes couleurs, rebondit, roule et s’arrête. On peut la reprendre, la relancer ou la remettre dans l’AMS, à la place voulue. Après 3 s sans bouger, elle rétrécit sous une pluie d’étincelles 3D et revient dans l’AMS.

La bobine ne quitte jamais les données : découpe, export, liste des objets et enregistrement l’ignorent (ADR 0011). L’explosion est mesurée par `pnpm check:photosensitivity` : 2 éclairs par seconde au pire, pour 3 permis. Limite : la bobine heurte la boîte englobante des modèles, pas leur surface exacte.

Vérifié dans le navigateur, sur les trois thèmes ; non vérifié dans Electron. Demande : « Quand on déplace une bobine au-delà de la limite de l’AMS, la faire sortir de l’AMS […] ».

**Niveau monté : Mineur** (fonction nouvelle et notable ; add-ins et correctif repartent à 0, Builds +1). **Pas plus haut** : ni nouvel espace, ni changement du tranchage ou de l’organisation de l’application. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.1.18.0.520 — 2026-12-28

Assistant : les couleurs de la sphère sont maintenant un dégradé en rond (azur, indigo, violet, rose, corail, ambre, vert, turquoise), toutes visibles à la fois, qui se déplacent et se déforment comme un fluide. Huit gouttes de couleur forment un anneau qui tourne lentement ; un courant l'étire, elles se repoussent sans jamais quitter leurs voisines : seules des teintes proches se mêlent. Couleurs ternes et presque immobiles quand l'Assistant est inactif ; plus vives, plus agitées et secouées par la voix quand il parle (moins de trois battements par seconde, photosensibilité). Calcul `utils/orbFluid.ts` et `utils/orbColor.ts` (12 tests), dessin `OrbGradient.tsx`. Banc d'essai : `?side=left`. Complexité d'`AssistantCorner` et de `CustomTooltip` ramenée sous la limite. Rendu contrôlé sur images dans le banc d'essai (Electron, 60 i/s), y compris la pilule à gauche ; pas dans l'application elle-même. Demandes : « toutes les couleurs à la fois, même si elles doivent se déplacer dans la sphère et interagir comme des fluides », « pas assez de vert et de bleu », « les couleurs font trop enfantin et pas assez IA ».

**Justification** : Add-ins : nouvelle animation de la sphère, petit ajout visuel, Correctif remis à zéro ; pas plus haut : ni fonction ni espace nouveau ; Builds +1. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.1.17.1.519 — 2026-12-28

Annulation des prototypes de la sphère de l'Assistant (version `alpha-0.2.4.2.1.17.1.517`) : dossier `research/sphere-assistant` supprimé, ébauche `utils/orbFluid.ts` et son test remis dans l'état d'avant (non branchés, un test en échec). L'application n'avait pas changé. Demande : « tout annuler depuis le message "Proposer 4 prototypes d'animation" ».

**Justification** : Builds seul : retour en arrière sur des prototypes hors de l'application, rien d'ajouté ni de corrigé, donc ni Correctif ni au-dessus. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.1.17.1.518 — 2026-12-28

Curseurs maison absents au démarrage : le serveur de développement, lancé avant l’ajout de leur extension PostCSS, ne les appliquait pas ; redémarré. Builds : aucun code modifié.

## alpha-0.2.4.2.1.17.1.517 — 2026-12-28

Sphère de l'Assistant : quatre fluctuations des couleurs à essayer (`research/sphere-assistant/index.html` : Encres, Taches, Ondes, Tourbillons), avec la sphère et la palette actuelles, sans changement. Rien d'intégré à l'application. Demandes : « la sphère doit avoir toutes les couleurs à la fois, même si elles doivent se déplacer dans la sphère et interagir comme des fluides », « 4 types d'animation selon la sphère et les couleurs actuelles ».

**Justification** : Builds seul : prototypes hors de l'application, rien d'ajouté ni de corrigé dans Apex, donc ni Correctif ni au-dessus. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.1.17.1.516 — 2026-12-28

Relance de l’application de bureau. Builds : aucune modification du logiciel (demande : « relancer »).

## alpha-0.2.4.2.1.17.1.515 — 2026-12-28

Ctrl+S sur un projet qui a déjà son fichier le réécrit sans ouvrir de boîte, dans deux cas où elle s’ouvrait encore : (1) en développement, une modification du code pendant qu’Apex tourne recréait `projectSave.ts` et faisait oublier le chemin du projet, alors que le titre l’affichait toujours (état maintenant gardé par `keepAcrossHotReload`, `utils/hotState.ts`) ; (2) le projet ouvert était renommé depuis l’Accueil (`projectFileRenamed`). La boîte reste pour un projet sans fichier, ou dont le fichier a disparu ou ne peut pas être écrit. Tests ajoutés ; cas (1) reproduit avec l’ancien code et corrigé avec le nouveau dans une copie isolée sous Vite ; non vérifié dans Electron. Demande : « quand le projet existe déjà mais n’est juste pas enregistré, un Ctrl+S overwrite sans ouvrir de dialogue ».

**Niveau monté : Correctif** (rétablit un comportement déjà prévu, Builds +1). **Pas plus haut** : ni bouton, ni réglage, ni fonction ajoutés. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.4.2.1.17.0.514 — 2026-12-28

Builds : l’utilisateur signale que l’erreur de tranchage aux parois et au remplissage est réglée ; aucun code changé. Message : « C’est réglé ».

**Niveau monté : Builds seul.** **Pas plus haut** : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.17.0.513 — 2026-12-28

Assistant : la sphère prend des couleurs d'IA. Active (en ligne et à l'écoute) : dégradé très vif et fluo (bleu électrique, indigo, violet, magenta, orange, jaune) dont la teinte dérive lentement. Inactive (hors ligne, en chargement, écoute interrompue) : mêmes couleurs, ternes et figées. Quand il parle : couleurs encore plus vives, teinte secouée et éclat poussé au rythme de la voix (énergie du spectre). Changements d'état progressifs ; sans mouvement (sphère figée, mouvement réduit) pas de dérive ni de secousse. Le dégradé est peint par un filtre SVG (`OrbGradient.tsx`) et animé image par image (`useOrbPaint.ts`, `utils/orbColor.ts`, 8 tests). Le micro en panne garde son dessin d'alerte. Type-check, eslint et tests passés ; non vérifié à l'écran (rendu du filtre à contrôler dans Electron). Demande : « donner à la sphère des couleurs de l'IA très flashy et fluo ; couleurs plus ternes quand il est inactif ; les faire vibrer quand il parle ».

**Justification** : Add-ins : nouvelle apparence de la sphère (petite fonction visuelle), pas un défaut corrigé ; Correctif remis à zéro ; plus haut non levé (aucun espace ni fonction de tranchage) ; Builds +1. Remplace la règle antérieure « sphère orange / blanche ». pex/VERSION et VERSIONS.md non mis à jour (dépôt absent).
## alpha-0.2.4.2.1.16.2.512 — 2026-12-28

Assistant (coin inférieur gauche) : dans l'espace Prévisualisation, il s'élève au-dessus de la liste des régions au lieu de la recouvrir, avec la même courbe que son ouverture. Nouvel événement `apex-corner-panel` (hauteur du panneau, 0 quand il est absent), émis par `RegionsPanel`. Type-check et eslint passés ; non vérifié à l'écran. Demande : « décaler dans ce cas l'Assistant vers le haut pour éviter les superpositions », « dans l'espace Preview ».

**Justification** : Correctif : corrige une superposition, sans fonction nouvelle ; Add-ins non levé ; plus haut non levé ; Builds +1. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).
## alpha-0.2.4.2.1.16.1.511 — 2026-12-28

Assistant : le bouton rond plat de la nouvelle interface (« Fidèle » et Plateau) est remplacé par la bulle en verre d'avant, avec sa sphère animée, qui se développe en pilule. Elle est maintenant au coin inférieur gauche de la vue 3D (à droite du panneau fixe), la pilule s'ouvrant vers la droite avec la colonne de commandes à son bord droit. Nouveau placement d'infobulle `above-start`. Type-check passé ; non vérifié à l'écran. Demande : « remettre l'interactif qu'on avait avant pour l'assistant (pas cet icône plat) » puis « le déplacer en bas à gauche ».

**Justification** : Correctif : rétablit un comportement retiré par la nouvelle interface, sans fonction nouvelle ; Add-ins non levé ; plus haut non levé ; Builds +1. L'icône `AssistantMark` n'est plus utilisée (laissée dans le jeu d'icônes). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).
## alpha-0.2.4.2.1.16.0.510 — 2026-12-28

La vue tourne environ 2,5 fois plus vite au clic droit. Les deux cadrans du curseur d’orbite (rotation, inclinaison) ont chacun leur option dans Paramètres › Affichage (Désactivé, Degrés, Radians, Grades), désactivés par défaut. Demande : « augmenter aussi la vitesse de rotation […] proposer les deux petits cadrans […] en deux options séparées […], en plusieurs unités ; et désactiver les deux par défaut ».

**Niveau monté : Add-ins** (deux options ajoutées et un réglage de vitesse, Correctif remis à zéro, Builds +1). **Pas plus haut** : aucune fonction de tranchage ni espace nouveau.

## alpha-0.2.4.2.1.15.1.509 — 2026-12-28

Interface au contrat 27 du moteur (demande R-049) : schéma et vecteurs resynchronisés ; nouveau champ `field_solver.planar.bend_section` non exposé, rien à envoyer. Sans cela le moteur refusait les tranchages de l’interface. Demande : « passer à la dernière version du contrat (R049) ».

**Niveau monté : Correctif** (rétablit le tranchage, Builds +1). **Pas plus haut** : rien de nouveau dans l’interface.

## alpha-0.2.4.2.1.15.0.508 — 2026-12-28

Curseur « main » retiré de toute l’interface (boutons, onglets, cartes cliquables, touches du plateau) ; les curseurs utiles (saisie, redimensionnement, poignées) restent. Un test interdit son retour. Demande : « ne pas mettre le curseur Hand sur les boutons, ça fait logiciel cheap ».

**Niveau monté : Add-ins** (retouche d’un comportement d’apparence, Correctif remis à zéro, Builds +1). **Pas Correctif** : ce n’était pas un bug. **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.2.1.14.0.507 — 2026-12-28

Glisser la vue au bouton du milieu montre le curseur « Déplacer », avec ou sans perspective. Demande : « seulement pour glisser la vue, mettre le curseur Déplacer », puis relancer Apex.

**Niveau monté : Add-ins** (petit ajout : un geste qui n’avait pas de curseur en a un ; Correctif remis à zéro, Builds +1). **Pas plus haut** : le geste lui-même ne change pas.

## alpha-0.2.4.2.1.13.1.504 — 2026-12-28

Curseurs : les trois mains reprennent les proportions de celles du système (une seule main, quatre doigts posés sur les pixels, trois positions) ; les curseurs entre deux colonnes et entre deux lignes ont deux barres écartées. Demandes : « rapprocher les curseurs 2 à 4 le plus possible de ceux de Windows », « séparer la ligne centrale », et un avis sur d’autres curseurs 3D (rien construit).

**Niveau monté : Correctif** (cinq dessins existants retouchés, Builds +1). **Pas plus haut** : aucun curseur ni aucune fonction ajoutés.

## alpha-0.2.4.2.1.13.0.503 — 2026-12-28

Tranchage en échec : l’application garde la trace complète du moteur, la requête et le maillage du plateau (`journaux-tranchage` dans le dossier de données d’Apex, cinq derniers échecs, rien n’est envoyé). Demande : « faire logguer l’interface ».

**Niveau monté : Add-ins** (un journal ajouté, Correctif remis à zéro, Builds +1). **Pas plus haut** : petit ajout de diagnostic, aucune fonction visible nouvelle.

## alpha-0.2.4.2.1.12.0.502 — 2026-12-28

Curseurs redessinés pour leur taille réelle (32 px) : main, main ouverte, main fermée, texte et pointage en silhouettes d’un seul tenant, sans traits intérieurs ; tiges des autres calées sur les pixels. Deux curseurs ajoutés, entre deux colonnes et entre deux lignes, posés sur les bords réglables des panneaux. Demandes : « les curseurs 2 à 6 semblent un peu brouillon avec des traits visibles », « tu as oublié ce type de curseur qui s’affiche entre les lignes et les colonnes Excel ».

**Niveau monté : Add-ins** (deux curseurs ajoutés, Correctif remis à zéro, Builds +1) ; il couvre aussi la correction des cinq dessins. **Pas plus haut** : seul l’aspect du pointeur change, aucune fonction nouvelle.

## alpha-0.2.4.2.1.11.0.501 — 2026-12-28

Builds : question sur l’erreur « 'MultiPolygon' object has no attribute 'exterior' » affichée à l’étape des parois et du remplissage ; recherche dans le moteur, cause exacte non trouvée, aucun code changé. Demande : « Qu’est-ce que c’est ? ».

**Niveau monté : Builds seul.** **Pas plus haut** : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.11.0.500 — 2026-12-28

Curseur d’orbite : le plateau et sa buse en miniature, inclinés comme la vue, avec deux cadrans en degrés (tour et inclinaison). Jeu de douze curseurs propres à Apex dans toute l’interface, tirés d’une même flèche à facettes (ADR 0010). Demandes : « intégrer deux cadrans au petit plateau », « le curseur par défaut d’Apex pourrait être la flèche du curseur “la crosse” », « un jeu de curseurs assortis spécialement pour Apex ».

**Niveau monté : Add-ins** (curseurs ajoutés, Correctif remis à zéro, Builds +1). **Pas plus haut** : l’aspect du pointeur change, aucune fonction ni aucun espace nouveau.

## alpha-0.2.4.2.1.10.0.499 — 2026-12-28

Libellés plus parlants pour huit étapes du tranchage, en cours comme en échec (surplombs, régions, forme de l’objet, surfaces des couches, parois, collisions, correction, G-code).

Add-ins : retouche de textes approuvée par numéros (4, 5, 8, 9, 10, 13, 14, 15). Pas Mineur ni au-dessus : aucune fonction nouvelle.

## alpha-0.2.4.2.1.9.1.498 — 2026-12-28

Builds : numérotation des libellés proposés, aucun code changé. Aucun niveau supérieur : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.9.1.497 — 2026-12-28

Builds : proposition de nouveaux libellés des étapes du tranchage, aucun code changé. Aucun niveau supérieur : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.9.1.496 — 2026-12-28

Curseur « orbite » : dix prototypes à essayer (`research/curseur-orbite/index.html`), rien d’intégré à l’application. Demande : « concevoir 10 prototypes très différents de ce curseur pour que je choisisse mon préféré ».

**Niveau monté : Builds seul** (maquettes hors de l’application). **Pas plus haut** : aucun code d’Apex ajouté ni corrigé.

## alpha-0.2.4.2.1.9.1.495 — 2026-12-28

Builds : question sur le sens de l’étape « Modèle de surface en hauteur », aucun code changé. Aucun niveau supérieur : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.9.1.494 — 2026-12-28

Menus des thèmes Apex x Orca et Apex Printbed : le menu entoure son bouton, qui devient sombre avec lui (un seul « Fichier »), et recouvre les titres voisins. Corrigé : dans l'application de bureau, menus décalés vers le bas de la hauteur de la barre de titre (second « Fichier » visible). Demande : « le Fichier du menu et le Fichier original doivent être le même, le menu doit s'étendre autour et le rendre sombre ».

**Niveau monté : Correctif** (défaut corrigé, Builds 493 → 494). **Pas plus haut** : aucun élément ni aucune fonction ajoutés.

## alpha-0.2.4.2.1.9.0.493 — 2026-12-28

Thème Apex Printbed : les touches du plateau portent les icônes d’Orca Slicer, les mêmes que la barre d’outils, et celles de ses boutons de plaque (fermer, orienter, disposer, verrou, réglages, filaments, avancer). « Sélectionner », « Vider », « Simplifier » et « Texture » gardent le dessin d’Apex. L’option de couleur, renommée « Icônes d’outils en couleur », vaut pour les deux thèmes. Demande : « mets les mêmes icônes sur les touches d’Apex Printbed ».

**Niveau monté : Add-ins** (dessins d’un élément existant remplacés, Correctif remis à zéro, Builds +1). **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.2.1.8.0.492 — 2026-12-28

Orbite : le centre est le premier endroit touché par le rayon du clic droit (modèle, tracé G-code ou plateau), marqué d’un point vert tant que le bouton est enfoncé. Sans rien sous le curseur : centre du plateau (cible de la caméra en Modélisation). Barre d’outils de la vue 3D agrandie (icônes 26 → 32 px, barre 38 → 46 px). Demande : « le premier endroit que le rayon touche est le centre de l’orbite » et « agrandir aussi la barre d’icônes ».

**Niveau monté : Add-ins** (un repère ajouté, un comportement et des icônes retouchés, Builds +1). **Pas plus haut** : aucune fonction ni aucun espace nouveau.

## alpha-0.2.4.2.1.7.0.491 — 2026-12-28

Barre d’outils du thème Apex x Orca : icônes d’Orca Slicer (AGPL-3.0, `src/lib/icons/orca/`, licence et mention jointes, ajoutées aux crédits), leur vert remplacé par l’orange d’Apex ; « Simplifier » et « Texture » gardent le dessin d’Apex. Option « Barre d’outils en couleur » (Paramètres › Affichage), désactivée par défaut. Demande : « mettre les icônes d’Orca Slicer dans la barre d’outils. Proposer une version colorée », puis « En orange du coup, pas en vert ».

**Niveau monté : Add-ins** (nouveaux dessins et une option, Correctif remis à zéro, Builds +1). **Pas plus haut** : aucune fonction de tranchage ni espace nouveau.

## alpha-0.2.4.2.1.6.0.490 — 2026-12-28

Menus des thèmes Apex x Orca et Apex Printbed : chaque menu se pose sur son bouton, coins confondus, et se déploie depuis lui ; le bouton reste devant. Les sous-menus se déploient depuis leur entrée. Bulle de souris qui restait affichée corrigée. Demande : « que le menu soit collé à « Fichier » et s'étende depuis « Fichier », et comme ça pour tous les autres menus ».

**Niveau monté : Add-ins** (retouche d'un élément existant, Correctif remis à zéro, Builds 489 → 490). **Pas plus haut** : aucune fonction nouvelle.

## alpha-0.2.4.2.1.5.0.489 — 2026-12-28

Plaques : au choix d’une plaque, l’ancienne retombe (avec un petit rebond) et la nouvelle se soulève ; les plaques non choisies restent plus bas, avec leurs modèles. Sans mouvement si le système demande de réduire les animations.

Add-ins : une animation ajoutée à la demande (« l’anciennement sélectionnée doit retomber et la nouvelle doit se soulever, avec une animation »). Pas Mineur ni au-dessus : retouche du choix des plaques existantes, aucune fonction notable.

## alpha-0.2.4.2.1.4.0.488 — 2026-12-28

Échec du tranchage : le panneau affiche « Échec de… », propre à l’étape en cause (« Échec du démarrage du tranchage. » si le moteur n’en a annoncé aucune), avec le message du moteur en dessous.

Add-ins : un message ajouté au panneau de progression, à la demande (« afficher un message “Échec du/de la/des…” avec un message pour chaque étape »). Pas Mineur ni au-dessus : aucune fonction nouvelle.

## alpha-0.2.4.2.1.3.0.487 — 2026-12-28

Boîte de suppression : phrase fournie par l’utilisateur, accordée au nombre de modèles (et adaptée à la sélection et à la plaque). Builds : texte d’une boîte ajoutée dans la version précédente, rien de nouveau ni de corrigé au sens des niveaux supérieurs.

## alpha-0.2.4.2.1.3.0.486 — 2026-12-28

Confirmations de suppression dans une boîte de dialogue d’Apex (modèles, sélection, plaque) à la place de celle du système. Option « Touches du plateau arrondies » (Paramètres › Affichage), désactivée par défaut. Add-ins : deux ajouts demandés (« mettre une vraie dialogue », « mettre l’arrondi en option »). Pas Mineur ni au-dessus : une boîte et un réglage d’aspect, aucune fonction de tranchage ni d’espace nouveau.

## alpha-0.2.4.2.1.2.0.485 — 2026-12-28

Plus de son à l’apparition du splash. Plateau transparent vu d’en dessous (grille opaque, épaisseur masquée) ; vu de dessus, inchangé. Add-ins : deux retouches demandées (« ne plus jouer le son au splash », « plateau transparent par en-dessous, pas par le dessus, grille opaque »). Pas Mineur ni au-dessus : aucune fonction nouvelle.

## alpha-0.2.4.2.1.1.0.484 — 2026-12-28

Builds : lancement d’Apex demandé, aucun code changé. Aucun niveau supérieur : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.1.0.483 — 2026-12-28

Builds : question sur l’usage du moteur depuis l’interface, aucun code changé. Aucun niveau supérieur : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.1.0.482 — 2026-12-27

Builds : question sur l’intérêt des nouveaux réglages du moteur, aucun code changé. Aucun niveau supérieur : rien d’ajouté ni de corrigé.

## alpha-0.2.4.2.1.1.0.481 — 2026-12-27

Interface au contrat moteur 26 (schéma et vecteurs resynchronisés) : le tranchage fonctionne de nouveau dans l'application. Les nouveaux réglages du moteur ne sont pas affichés, ses valeurs par défaut s'appliquent. Touches autour du plateau : plus d'arrondi, rangs droits, dans tous les thèmes. Régions : le tracé est masqué tant qu'elles sont affichées, la pièce revient en quittant la Prévisualisation, mention « non transmises » retirée, test d'ordre d'initialisation rétabli.

Add-ins : retouche d'aspect demandée (touches droites), avec la remise à niveau du contrat et des corrections (correctif remis à zéro). Pas Mineur ni au-dessus : aucune fonction nouvelle. Demandé : « mets l'interface au contrat 26 », « supprimer l'effet d'arrondi des boutons du plateau », « sur tous les thèmes ».

## alpha-0.2.4.2.1.0.0.480 — 2026-12-27

Régions du dernier tranchage (R-048, Element Ardor) : dans Prévisualisation, liste numérotée et colorée, pièce colorée par région, survol qui allume la région, double-clic pour renommer (noms gardés sur le poste, rattachés par `anchor`), petites régions (moins de 10 faces) rangées à part. Textes à valider. Vérifié dans le navigateur avec le fichier du moteur, pas dans l'application de bureau : le moteur est au contrat 26, l'interface au 20.

- **Mineur** (479 → 480) : une fonction notable ajoutée, demandée. Moyen et au-delà non montés : une liste d'affichage et de renommage, sans nouvel espace ni nouvelle méthode. Add-ins et Correctif repartent à 0.

## alpha-0.2.4.2.0.1.0.479 — 2026-12-27

Commit de l'interface demandé. Numéro repris d'`apex/VERSION` (`alpha-0.2.4.2.0.1.0.477`, moteur R-048 ; 478 pris par son commit suivant), plus élevé que celui de l'interface.

- **Builds** (478 → 479) : un commit, aucun changement de l'application. Correctif et niveaux supérieurs non montés par l'interface : rien de corrigé ni d'ajouté dans ce message.

## alpha-0.2.4.2.0.0.1.476 — 2026-12-27

Demande R-048 envoyée au moteur (`apex`, commit 12ccdb5) ; `apex/VERSION` et `VERSIONS.md` alignés.

- **Builds** (475 → 476) : envoi d'une demande, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.475 — 2026-12-27

Demande au moteur rédigée (non envoyée) : `research/refonte-ui/DEMANDE_MOTEUR_REGIONS.md`. Fonctions de régions non écrites : l'interface ne reçoit aucune région. Suppression des modèles d'essai bloquée par la protection de l'outil.

- **Builds** (474 → 475) : un document, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté dans l'application.

## alpha-0.2.4.2.0.0.1.474 — 2026-12-27

Bilan demandé : le nommage intelligent des zones ne vaut pas le coup pour l'instant.

- **Builds** (473 → 474) : une question, aucun changement. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.473 — 2026-12-27

Résultat du GAR-Lite 9B avec réflexion sur le Benchy : objet non reconnu seul ; prévenu, 3 zones sur 4.

- **Builds** (472 → 473) : résultat d'essai, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.472 — 2026-12-27

Essai du GAR-Lite 9B avec réflexion relancé (hors application).

- **Builds** (471 → 472) : essai en cours, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.471 — 2026-12-27

Modèles d'essai sortis de C: (plein) vers D:\apex_essais_ia ; téléchargement du GAR-Lite 9B. Application inchangée.

- **Builds** (470 → 471) : rangement de fichiers d'essai hors dépôt. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.470 — 2026-12-27

Avis demandé sur un tri multi-modèles et sur un LM dans la segmentation.

- **Builds** (469 → 470) : une question, aucun changement. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.469 — 2026-12-27

Essai hors application : GAR-Lite 4B sur un modèle 3DBenchy retourné ; objet non reconnu, une zone sur quatre bien nommée.

- **Builds** (468 → 469) : essai demandé, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.468 — 2026-12-27

Essai hors application : nommage par étapes (catégorie, objet, partie) avec GAR-Lite 4B, 17/24, comme en réponse directe.

- **Builds** (467 → 468) : essai demandé, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.467 — 2026-12-27

Planche des réponses du 4B (hors dépôt).

- **Builds** (466 → 467) : une image de résultats demandée, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.466 — 2026-12-27

Essai, hors application, de GAR-Lite 2B et 4B pour nommer des régions (24 images fabriquées) : avec liste 17/24 et 22/24 ; sans liste environ 12/24 et 17/24 (jugé à la main).

- **Builds** (465 → 466) : essai demandé, application inchangée. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.465 — 2026-12-27

Question sur le modèle prévu pour nommer les régions de segmentation : rappel de la recommandation (GAR-Lite 2B), rien de modifié dans l'application.

- **Builds** (464 → 465) : une question, aucun changement. Correctif et niveaux supérieurs non montés : rien de corrigé ni d'ajouté.

## alpha-0.2.4.2.0.0.1.464 — 2026-12-27

- Libellé du thème : « Apex x Orca - disposition type Orca Slicer, parfait pour les ordinateurs » (l'ancien « thème
  d'Orca Slicer » laissait croire qu'il venait de ce projet). `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Correctif** (libellé trompeur corrigé), rien d'ajouté : Add-ins et au-dessus non relevés ;
**Builds** 463 → 464. Demande de l'utilisateur : remplacer par « Disposition type Orca Slicer… ».

## alpha-0.2.4.2.0.0.0.463 — 2026-12-27

- **Thème « Apex Printbed »** (aperçu « Plateau ») : barre unique en haut, rail Machine / Filament / Réglages / Objets / 5 axes,
  tiroir fermé par défaut, outils en rangs de touches autour du plateau, lecture en bas de la Prévisualisation.
- **Choix du thème** (Paramètres › Affichage) : « Apex x Orca » (l'ancien Fidèle) ou « Apex Printbed ». « Interface précédente »
  n'est plus proposée ; ses fichiers restent.
- Corrigé : les touches et étiquettes du plateau transparaissaient derrière les Paramètres ; les valeurs d'axes se chevauchaient
  dans le panneau de Prévisualisation, bande repliée.
- Limites : écrans tactiles non essayés ; pas de curseur vertical de couches (la bande dépliée le remplace) ; la mise à jour
  renvoie toujours tous les thèmes (`app.asar` en un bloc). Noms du rail et textes nouveaux à valider.
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Moyen** (un second thème complet de l'interface, fonction assez importante), les niveaux à droite repartent
à 0, les deux corrections sont comprises ; Majeur et au-dessus non relevés (mêmes espaces, même moteur) ; **Builds** 462 → 463.
Demande de l'utilisateur : proposer le choix entre « Apex x Orca » et « Apex Printbed » et intégrer le thème Plateau.

## alpha-0.2.4.1.1.0.0.462 — 2026-12-27

- **Plusieurs plateaux** (thème Fidèle, jusqu’à 36) : « Ajouter une plaque » et la touche × ; grille à emplacements fixes,
  cage orange sur le plateau actif, les autres estompés ; un clic sur un plateau ou son modèle le choisit. Découpe,
  import, disposition, « Sélectionner » et « Vider » du plateau portent sur le plateau actif.
- **Scintillement au zoom** : la tranche du plateau, à 0,05 mm sous le dessus, est descendue à 1 mm.
- **Étiquettes** « Plaque n » au premier plan.
- Limites : la répartition par plateau et les plateaux vides ne sont pas conservés à la réouverture d’un projet ; pas
  encore de nom, verrou ni réglages par plateau, ni découpe de tous les plateaux. `apex/VERSION` non mis à jour.

**Justification** : **Mineur** (0 → 1), Add-ins et Correctif remis à 0, Builds 461 → 462 : une fonction nouvelle
(plusieurs plateaux), les deux corrections comprises ; Moyen et au-dessus non relevés (pas de nouvel espace ni de
refonte). Demandes : plateau sélectionnable et plusieurs plateaux, stries au zoom, étiquette au premier plan.

## alpha-0.2.4.1.0.2.1.461 — 2026-12-27

- **Infobulle parasite** : survoler le plateau du thème Fidèle n’affiche plus « flatPlate, Modèle 3D » (le filtre du
  survol et du clic écarte désormais les maillages `flatPlate*`). Test ajouté. `apex/VERSION` non mis à jour (dépôt absent).

**Justification** : **Correctif** (0 → 1), Builds 460 → 461 : bogue corrigé, rien d’ajouté ; Add-ins et au-dessus non
relevés. Demande : « attention à l’infobulle » (splash validé).

## alpha-0.2.4.1.0.2.0.460 — 2026-12-27

- Aucun changement de code : application de bureau relancée pour revoir le splash. `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (459 → 460), fin de message sans changement. Demande : revoir le splash.

## alpha-0.2.4.1.0.2.0.459 — 2026-12-27

- Aucun changement de code : fin de l’application de bureau signalée. `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (458 → 459), fin de message sans changement ; aucune demande nouvelle.

## alpha-0.2.4.1.0.2.0.458 — 2026-12-27

- Aucun changement de code : application de bureau relancée. `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (457 → 458), fin de message sans changement. Demande : « relance l’app ».

## alpha-0.2.4.1.0.2.0.457 — 2026-12-27

- Aucun changement de code : fin de l’application de bureau signalée. `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (456 → 457), fin de message sans changement ; aucune demande nouvelle.

## alpha-0.2.4.1.0.2.0.456 — 2026-12-27

- **Écran de démarrage** : la sphère d’anneaux n’est plus coupée par la carte, elle déborde sur le bureau à la même place
  et à la même taille (fenêtre transparente `splash-sphere.cjs` → `splash-rings.html`). Anneaux centrés (ils partaient vers
  la droite) et ombrés pour rester lisibles sur un bureau clair. `splash-sphere.html` (éclairs) reste inutilisé.
  `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : **Add-ins** (1 → 2), Builds 455 → 456 : retouche d’un élément existant ; Correctif non relevé (compris
dans le changement) ; Mineur et au-dessus non relevés (aucune fonction nouvelle). Demande : voir la sphère entière, hors de
la carte du splash.

## alpha-0.2.4.1.0.1.0.455 — 2026-12-27

- Aucun changement de code : application de bureau lancée. `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (454 → 455), fin de message sans changement ; Correctif et au-dessus non relevés.
Demande : « Lance l’app de bureau ».

## alpha-0.2.4.1.0.1.0.454 — 2026-12-27

- **Panneaux redimensionnables** (thème Fidèle) : le bord du panneau latéral et le haut de la bande du bas se glissent
  (curseur à deux flèches, double-clic = taille d’origine, flèches du clavier). Tailles bornées, gardées dans les réglages.
- **Catégories de Traitement repliables** : flèche devant chaque titre (bas = dépliée, haut = cachée), état gardé hors
  projet (`apex-settings.json` du dossier utilisateur dans l’application de bureau).
- **Écran de démarrage** : la sphère à éclairs n’est plus lancée, la pile d’anneaux d’avant revient ; le coup de
  tonnerre part désormais avec la carte. `splash-sphere.cjs` / `.html` restent sur le disque, inutilisés.
- Textes des infobulles : à valider. `apex/VERSION` non mis à jour (dépôt `apex` absent).

**Justification** : **Add-ins** (0 → 1), Correctif remis à 0, Builds 453 → 454 : petits ajouts à des éléments existants
(poignées, flèches, retour d’une ancienne animation) ; Mineur et au-dessus non relevés (aucune fonction ni espace
nouveau). Demandes : redimensionner la bande du bas et le panneau latéral, replier les catégories, enlever les éclairs
du splash.

## alpha-0.2.4.1.0.0.0.453 — 2026-12-27

- Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron relancés, la session précédente les
  ayant arrêtés. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (452 → 453), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « relancer ».

## alpha-0.2.4.1.0.0.0.452 — 2026-12-27

- **Interface Fidèle refaite sur l'aperçu A** : barre de menus, onglets, réglages (effet de survol gardé), barre d'outils,
  plateau à la forme du profil avec ses touches courbes, axes au coin et numéro de plaque, panneau posé à droite en
  Prévisualisation, pages Appareil, Projet et Calibration. Noms, icônes, aides et états viennent d'un catalogue
  (`src/shell/fidele/catalogue.json`) ; une commande qui n'agit pas encore porte un petit cercle. Cases à cocher et champs
  de texte : ceux du slicer. La bande du bas (ordre d'impression, axes) reste celle de l'aperçu D.
- **Corrigé** : le logo de l'accueil se téléportait à sa place à la fin du démarrage ; il y glisse maintenant.
- **Corrigé** (les deux interfaces) : le cube de vue montrait l'axe X à la place de l'axe Y (rotation de 90°).
- Onze réglages du catalogue n'ont pas de texte d'aide : à rédiger. Textes et icônes à valider. Pas essayé dans Electron
  depuis la refonte. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : **Moyen** relevé (l'interface par défaut change nettement d'aspect et gagne menus, plateau et pages) ;
Majeur non relevé (ni nouvel espace ni nouveau moteur : c'est la suite de l'interface de la 450) ; les niveaux à droite
repartent à 0, les deux corrections sont comprises ; **Builds** 451 → 452. Message de l'utilisateur : corriger l'animation
de démarrage et partir d'une base strictement identique à l'aperçu.

## alpha-0.2.4.0.0.0.0.451 — 2026-12-27

- Aucun changement de code : lancement de l'application de bureau pour l'essai de l'interface Fidèle. `apex/VERSION` et
  `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (450 → 451), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Message de l'utilisateur : lancer l'application de bureau.

## alpha-0.2.4.0.0.0.0.450 — 2026-12-27

- **Nouvelle interface « Fidèle »** (par défaut) : barre de menus (Fichier, Édition, Affichage, Calibration, Aide), rangée des
  espaces avec Découper et Exporter, panneau fixe à gauche (imprimante, filaments, traitement), outils au-dessus de la vue 3D,
  barre d'aide en bas. La vue 3D occupe la place restante et recule quand elle est étroite.
- **Prévisualisation** : bande du bas (ordre d'impression, inclinaisons, axes, lecture), repliable ; panneau fixe à droite
  (Coloration, Édition, Fonction). Les régions et les collisions du moteur ne sont pas transmises : la bande le dit.
- **Thèmes** : Paramètres › Affichage › Thème de l'interface, changement immédiat ; les thèmes autres que Fidèle sont chargés à la
  demande (ADR 0009). « Interface précédente » reste disponible, temporairement. Le thème Plateau reste à faire.
- Corrigés au passage : ligne A/B/C de l'outil Couper qui sortait de son panneau ; échelle de Modélisation cachée par l'Assistant.
- Non essayé dans l'application de bureau (tranchage, édition par nœuds, enregistrement). `apex/VERSION` et `VERSIONS.md` non
  mis à jour (dépôt `apex` absent de ce poste).

**Justification** : **Majeur** relevé (3 → 4) : nouvelle fonction importante, la disposition de toute l'interface change et devient
interchangeable ; les niveaux à droite repartent à 0, **Builds** 449 → 450. Global non relevé : le cœur du logiciel ne change pas,
et la refonte n'est ni finie (Plateau) ni validée. Message de l'utilisateur : feu vert pour la refonte de l'interface.

## alpha-0.2.3.1.16.14.0.449 — 2026-12-27

- Aucun changement de code : demande notée pour la suite (aperçu des touches autour du plateau sans arrondi), hors du dépôt
  (`slicer_ux/research/refonte-ui/IDEES.md`). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (448 → 449), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté dans l'application). Message de l'utilisateur : proposer demain une version sans
l'arrondi des touches autour du plateau, rien ce soir.

## alpha-0.2.3.1.16.14.0.448 — 2026-12-27

- Aucun changement de code : trois idées de l'utilisateur pour la refonte notées hors du dépôt (`slicer_ux/research/refonte-ui/IDEES.md`) :
  Plateau par défaut sur tablette graphique, espace similaire en Modélisation, simulation de la tête avec son modèle exact.
  `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (447 → 448), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté dans l'application). Message de l'utilisateur : trois idées pour le lendemain.

## alpha-0.2.3.1.16.14.0.447 — 2026-12-26

- Aucun changement de code : refonte de l'interface reportée au lendemain. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (446 → 447), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Message de l'utilisateur : « OK, t'as raison. Je suis fatigué. À d'main. ».

## alpha-0.2.3.1.16.14.0.446 — 2026-12-26

- Aucun changement de code : échange sur le moment de commencer la refonte de l'interface. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (445 → 446), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Message de l'utilisateur : « Tu meurs d'envie de le faire, ou on le fait demain? ».

## alpha-0.2.3.1.16.14.0.445 — 2026-12-26

- Aucun changement de code. Direction de la refonte précisée par l'utilisateur : aperçu A (Fidèle) avec la bande du bas de **D** en
  Prévisualisation (et non celle de C, écrite par erreur en 444), et C (Plateau) en thème au choix dans les Paramètres. Réalisation
  en attente de son feu vert. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (444 → 445), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté dans l'application). Demande de l'utilisateur : corriger le choix du panneau du bas et
attendre son feu vert avant toute réalisation.

## alpha-0.2.3.1.16.14.0.444 — 2026-12-26

- Aucun changement de code. Direction de la refonte choisie par l'utilisateur : aperçu A (Fidèle), avec le panneau du bas de C en
  Prévisualisation, et C (Plateau) proposé comme thème dans les Paramètres, chargé séparément du thème principal. Estimation de la
  durée de réalisation donnée. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (443 → 444), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté dans l'application). Demande de l'utilisateur : choix de la direction et durée de
l'application à l'interface réelle, comparée à celle des quatre aperçus.

## alpha-0.2.3.1.16.14.0.443 — 2026-12-26

- Aucun changement de code : comparaison des modèles qui voient les images pour nommer les régions d'impression, en 2, 4 et 9 milliards de paramètres. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (442 → 443), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : trouver le modèle le plus adapté en 2B ou moins, en 4B et en 7/8/9B.

## alpha-0.2.3.1.16.14.0.442 — 2026-12-26

- Aucun changement de code : recherche des modèles faits pour nommer des objets ou des parties d'objet. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (441 → 442), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « Y a-t-il des modèles qui sont faits pour nommer des choses? ».

## alpha-0.2.3.1.16.14.0.441 — 2026-12-26

- Aucun changement de code : vérification de la capacité des modèles de l'Assistant à lire des images. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (440 → 441), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : savoir si le modèle intégré dans l'interface peut voir les images.

## alpha-0.2.3.1.16.14.0.440 — 2026-12-26

- Aucun changement de code : proposition de nommage des régions d'impression (numéro et repères, renommage à la main, modèle d'IA en option). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (439 → 440), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : comment nommer les régions, avec l'idée d'un modèle de langage.

## alpha-0.2.3.1.16.14.0.439 — 2026-12-26

- Aucun changement de code : explication de l'intérêt de l'aperçu D (Multi-axes). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (438 → 439), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « En fait, l'intérêt de D, c'est quoi? ».

## alpha-0.2.3.1.16.14.0.438 — 2026-12-26

- Aucun changement de code de l'application : quatre aperçus de refonte de l'interface (Fidèle, Couches, Plateau, Multi-axes),
  tableau de 1 346 fonctions, règle de matériau, écarts, conflits de raccourcis et données à demander au moteur, rangés hors du
  dépôt (`slicer_ux/research/refonte-ui/apercus/index.html`). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (437 → 438), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté dans l'application). Demande de l'utilisateur : quatre aperçus et le tableau des
fonctions pour choisir une direction, sans toucher au code avant son choix.

## alpha-0.2.3.1.16.14.0.437 — 2026-12-26

- Aucun changement de code : réponse à un remerciement. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (436 → 437), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Message de l'utilisateur : « Merci ».

## alpha-0.2.3.1.16.14.0.436 — 2026-12-26

- Aucun changement de code : prompt de refonte de l'interface adapté à l'état réel d'Apex, rangé hors du dépôt
  (`slicer_ux/research/refonte-ui/PROMPT_REFONTE_UI.xml`). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de ce poste).

**Justification** : seul **Builds** relevé (435 → 436), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté dans l'application). Demande de l'utilisateur : adapter le prompt de refonte à l'interface
et aux caractéristiques actuelles, et dire ce qui a été adapté.

## alpha-0.2.3.1.16.14.0.435 — 2026-12-26

- Aucun changement de code : réponse à une question. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` non cloné
  sur ce poste ; le dépôt distant est resté à `alpha-0.2.3.1.15.3.0.389`).

**Justification** : seul **Builds** relevé (434 → 435), niveau par défaut d'une fin de message ; Correctif et au-dessus non
relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « Prêt pour un défi de taille? ».

## alpha-0.2.3.1.16.14.0.434 — 2026-12-26

- Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron relancés, la session précédente les
  ayant arrêtés. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (433 → 434), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « encore » (relancer l'app de bureau).

## alpha-0.2.3.1.16.14.0.433 — 2026-12-18

- Ruban du haut : les 12 boutons de Préparation (Fichier, Enregistrer, Sons / Sons coupés, imprimante, Importer, Déplacement, Rotation, Échelle, Texture, Couper, Disposer, Caméra) prennent les icônes en couleur du jeu H choisi sur la planche. Nouveau : `src/lib/icons/ribbonArt.tsx`, `ribbonArtTexture.tsx`, `ribbonIcons.tsx` (`RibbonIcon`) et son test. Charte : nouvelle section 7 (exception du ruban).
- Nettoyage : suppression de `ToolAxisIcons.tsx` et des glyphes devenus inutiles (`volume-on`, `volume-off`, `cube-plus`, `arrange`, `cut`, `bricks`, `maximize`) avec leurs exports.
- Justification : Add-ins (13 → 14, Correctif à 0, Builds 432 → 433). L'utilisateur a demandé « implémenter les icônes » : ajout d'un composant et de dessins, sans corriger de défaut (pas Correctif), sans changer le fonctionnement ni la structure (pas Mineur ou plus). Dépôt partagé `apex` absent de ce poste : `apex/VERSION` et `VERSIONS.md` non mis à jour.

## alpha-0.2.3.1.16.13.0.432 — 2026-12-18

- Ruban de Préparation : les boutons Sélection (groupe Manipuler) et Ajuster (groupe Vue) sont retirés (`SidebarParts.tsx`). L'outil de sélection existe toujours dans le code, sans bouton. Nettoyage : l'événement `apex-fit-screen` (que plus rien n'émet ni n'écoute) et l'export d'icône `Maximize2` (plus utilisé) sont supprimés.
- Justification : Add-ins (12 → 13, Correctif à 0, Builds 431 → 432). L'utilisateur a demandé « Supprimer aussi Sélection et Ajuster du vrai ruban » : retrait de deux boutons, petit changement visible, pas un défaut corrigé (pas Correctif), pas assez large pour Mineur ou plus. Dépôt partagé `apex` absent de ce poste : `apex/VERSION` et `VERSIONS.md` non mis à jour.

## alpha-0.2.3.1.16.12.0.431 — 2026-12-18

- Panneau de réglages de Préparation : la ligne de séparation passe de « au-dessus du groupe » à « à droite du titre de section » (le titre, puis un filet fin qui court jusqu'au bord du panneau). Fichier : `CategoriesSidebar.module.scss` (`.sectionGroup`, `.sectionTitle::after`).
- Justification : Add-ins (11 → 12, Correctif à 0, Builds 430 → 431). L'utilisateur a demandé « Ligne de séparation à droite du titre de section » : petit changement visible, pas un défaut corrigé (pas Correctif), pas assez large pour Mineur ou plus. Dépôt partagé `apex` absent de ce poste : `apex/VERSION` et `VERSIONS.md` non mis à jour.

## alpha-0.2.3.1.16.11.0.430 — 2026-12-18

- Panneau de réglages de Préparation (Qualité, Solidité, Vitesse…) : les groupes de réglages (Hauteur de couche, Largeur de ligne, Couture…) ne sont plus dans des sous-panneaux sombres arrondis. Une simple ligne de séparation fine sépare chaque groupe du précédent (`CategoriesSidebar.module.scss`, `.sectionGroup`). Les lignes de réglage elles-mêmes ne changent pas.
- Justification : Add-ins (10 → 11, Correctif remis à 0, Builds 429 → 430). L'utilisateur a demandé « Supprimer les grands panneaux de regroupement et simplement utiliser des lignes de séparation » : c'est un petit changement visible du logiciel, pas la correction d'un défaut (donc pas Correctif), et pas assez large pour un Mineur ou plus haut (un seul style de panneau). Le dépôt partagé `apex` est absent de ce poste : `apex/VERSION` et `VERSIONS.md` non mis à jour.

## alpha-0.2.3.1.16.10.0.429 — 2026-12-18

- Propositions d'icônes du ruban, jeu H : le bouton Ajuster est retiré de la planche du ruban de Préparation ; le groupe Vue ne garde que Caméra. Le texte de la planche dit maintenant 13 boutons et 14 icônes.
- Justification : Builds seulement (428 → 429). L'utilisateur a demandé « Supprimer aussi Ajuster ». Le travail porte sur la planche de propositions, hors du logiciel : aucun défaut corrigé (pas de Correctif), rien d'ajouté au logiciel (pas d'Add-ins ni plus haut). Le dépôt partagé `apex` est absent de ce poste : `apex/VERSION` et `VERSIONS.md` non mis à jour.

## alpha-0.2.3.1.16.10.0.428 — 2026-12-18

- Propositions d'icônes du ruban, jeu H : le bouton Sélection est retiré de la planche du ruban de Préparation (groupe Manipuler : Déplacement, Rotation, Échelle, Texture, Couper). Le texte de la planche dit maintenant 14 boutons et 15 icônes.
- Justification : Builds seulement (427 → 428). L'utilisateur a demandé « Supprimer Sélection ». Le travail porte sur la planche de propositions, hors du logiciel : aucun défaut corrigé (pas de Correctif), rien d'ajouté au logiciel (pas d'Add-ins ni plus haut). Le dépôt partagé `apex` est absent de ce poste : `apex/VERSION` et `VERSIONS.md` non mis à jour.

## alpha-0.2.3.1.16.10.0.427 — 2026-12-18

- Propositions d'icônes du ruban, jeu H :
  - Texture : une texture par face du cube, dessinée dans le plan de la face pour suivre la perspective. Briques sur la face
    avant, feuilles sur le dessus, moletage (losanges croisés) sur le côté. L'échantillon bleu clair est retiré.
  - Caméra : un œil (amande claire, iris bleu, pupille sombre) remplace l'appareil photo. C'est le même sens que l'icône
    actuelle du logiciel.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (426 → 427), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demandes de l'utilisateur : « Pour Texture, mettre une texture brique sur une face, une texture
feuille sur l'autre et moletage sur la troisième » et « Garder un œil pour la caméra ».

## alpha-0.2.3.1.16.10.0.426 — 2026-12-18

- Propositions d'icônes du ruban, jeu H :
  - Déplacement et Échelle : l'axe vert est rallongé à mi-chemin entre ses deux longueurs précédentes (17 → 20 unités).
  - Échelle : les carrés n'ont plus de contour (poignées rouge, verte et bleue, et origine blanche).

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (425 → 426), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « trop courts maintenant ; supprimer les contours des carrés de
Échelle ».

## alpha-0.2.3.1.16.10.0.425 — 2026-12-18

- Propositions d'icônes du ruban, jeu H :
  - Déplacement et Échelle : l'axe vert, en diagonale, est raccourci de 24 à 17 unités. Il paraît maintenant de la même longueur
    que les axes rouge et bleu, comme un axe vu en fuite.
  - Échelle : les traits d'axe sont en pointillés blancs. Les poignées carrées gardent les couleurs rouge, vert et bleu.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (424 → 425), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Pour Déplacement et Échelle l'axe vert est plus long ; mettre les
traits d'axe en pointillés blancs dans Échelle ».

## alpha-0.2.3.1.16.10.0.424 — 2026-12-18

- Propositions d'icônes du ruban, jeu H : le cube est retiré de Déplacement, Rotation et Échelle.
  - Déplacement : trois flèches X rouge, Y vert, Z bleu, partant d'une origine hexagonale blanche.
  - Rotation : les trois anneaux A, B, C seuls, avec un point blanc au centre.
  - Échelle redessinée : les trois axes rouge, vert et bleu, chacun terminé par une poignée carrée, avec une origine carrée
    blanche.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (423 → 424), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Pour Déplacement, Rotation et Échelle, supprimer le cube. Revoir
aussi Échelle avec les axes RVB ».

## alpha-0.2.3.1.16.10.0.423 — 2026-12-18

- Propositions d'icônes du ruban, jeu H, « Rotation » : trois anneaux autour de la pièce, comme un outil de rotation.
  - A (autour de X) est rouge, B (autour de Y) vert, C (autour de Z) bleu, aux couleurs des axes de Déplacement.
  - La moitié arrière des anneaux rouge et bleu passe derrière la pièce.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (422 → 423), le niveau par défaut. Le travail porte sur une proposition hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « pour l'icône rotation, utilise 3 cercles rouge, vert et bleu
représentant les axes A, B et C ».

## alpha-0.2.3.1.16.10.0.422 — 2026-12-17

- Colonne gauche de Préparation :
  - L'arborescence des modèles est masquée (`MODEL_TREE_VISIBLE = false` dans `ModelStatusBox.tsx`). Son code est conservé ;
    un seul drapeau suffit pour la remettre.
  - L'AMS est réduit à ×0,8, comme les panneaux latéraux (`zoom` sur `.card`, `AmsCard.module.scss`). La colonne mesure la
    taille réduite : les catégories et le panneau de réglages remontent d'autant.

  Non vérifié à l'écran. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : **Add-ins** est relevé (9 → 10, Correctif remis à 0), ainsi que **Builds** (421 → 422). Ce sont deux
réglages d'interface demandés, pas des défauts corrigés, donc pas Correctif. Aucune fonction n'est ajoutée, donc ni Mineur ni
au-dessus. Demande de l'utilisateur : « Masquer l'arborescence des modèles. Réduire l'échelle de l'AMS ».

## alpha-0.2.3.1.16.9.1.421 — 2026-12-17

- Barre des catégories de Préparation : la barre est resserrée à l'horizontale pour que les cinq onglets tiennent dans la
  pilule de 360 px sans couper « Autres ».
  - Écart entre les onglets : 6 → 0 px.
  - Marge de chaque côté du texte : 12 → 7 px.
  - La barre de soulignement suit (retrait de 8 → 5 px).

  Hauteur inchangée, car elle est calée sur le verre animé (`PILL`). Non vérifié à l'écran. `apex/VERSION` n'est pas poussé
  (dépôt `apex` absent).

**Justification** : **Correctif** est relevé (0 → 1), ainsi que **Builds** (420 → 421). Le changement corrige un défaut
d'affichage, le dernier onglet coupé, aggravé par le passage du texte à 14 px. Rien n'est ajouté, donc ni Add-ins ni au-dessus.
Demande de l'utilisateur : « Réduire la taille du menu horizontal ».

## alpha-0.2.3.1.16.9.0.420 — 2026-12-17

- Panneau de réglages de Préparation : les tailles de texte sont inversées (`CategoriesSidebar.module.scss`).
  - Les onglets de catégorie (Qualité, Solidité, Vitesse, Supports, Autres) passent de 12 à 14 px.
  - Le contenu du menu passe de 14 à 12 px : titres de section, libellés, valeurs et champs.

  Non vérifié à l'écran. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : **Add-ins** est relevé (8 → 9, Correctif remis à 0), ainsi que **Builds** (419 → 420). C'est un petit
réglage d'aspect demandé, pas la correction d'un défaut : ni Correctif seul, ni Mineur ou au-dessus, puisqu'aucune fonction
n'est ajoutée. Demande de l'utilisateur : « Inverser les tailles des textes rouge et bleu » (onglets de catégorie et contenu du
menu).

## alpha-0.2.3.1.16.8.2.419 — 2026-12-17

- Propositions d'icônes du ruban, jeu H :
  - Le raffinage « pièce toujours vue tranchée » de 418 est abandonné : retour aux icônes de 417 (cubes orange).
  - Rendu mat : plus aucun dégradé (acier, pavillon, caisson, lecteur, appareil, bloc bas de Couper, chacun ramené à sa teinte
    moyenne) ni reflet blanc. La charte H est mise à jour.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (418 → 419), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Supprimer l'histoire de la pièce toujours en vue tranchée […]
commencer par supprimer l'effet brillant ».

## alpha-0.2.3.1.16.8.2.418 — 2026-12-17

- Propositions d'icônes du ruban, jeu H : raffinage du ruban de Préparation. La pièce est toujours vue tranchée : une pile de
  couches, coin chanfreiné, léger décalage entre couches tiré au hasard avec une graine fixe. Elle remplace le cube en perspective
  répété partout.
  - Sons : une grille de haut-parleur et des barres de niveau. Sons coupés : les mêmes barres, à plat.
  - Importer : la dernière couche se pose sur la pile.
  - Rotation : l'anneau passe derrière la pièce.
  - Échelle : des cotes de plan.
  - Texture : peau rugueuse sur la pièce et échantillon de maille.
  - Disposer : pièces emboîtées.
  - Caméra : le champ de vision vise la pièce.
  - Ajuster : la pièce est recentrée dans le cadre.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (417 → 418), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Bien regarder les icônes, puis les raffiner pour qu'elles soient plus
originales » (et la question sur les données aléatoires).

## alpha-0.2.3.1.16.8.2.417 — 2026-12-17

- Propositions d'icônes du ruban, jeu H :
  - « Couper » est redessiné d'après le modèle fourni par l'utilisateur : un bloc vu de face, coupé à l'horizontale. La tranche
    du haut est orange, celle du bas en acier gris, avec une ligne de coupe rouge en pointillés entre les deux.
  - Toutes les pièces (cubes) passent du vert à l'orange (#f97316). La pièce en cours d'impression et le fil de l'icône
    Imprimante aussi, puisqu'ils sont la même matière.
  - La charte H et la planche du ruban sont mises à jour.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (416 → 417), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Pour l'icône Couper s'inspirer de celle-ci mais avec des pointillés
rouges et le bleu en orange. Mettre tous les cubes verts des icônes en orange ».

## alpha-0.2.3.1.16.8.2.416 — 2026-12-17

- Propositions d'icônes du ruban, jeu **H « Couleur libre »** : toute la barre de l'espace Préparation est maintenant dessinée,
  soit 16 icônes pour 15 boutons. Les 11 nouvelles : Sons, Importer, Sélection, Déplacement, Rotation, Échelle, Texture, Couper,
  Disposer, Caméra, Ajuster.
  - Les couleurs restent les mêmes d'une icône à l'autre : axes X rouge, Y vert, Z bleu ; pièce imprimée en vert ; sélection et
    vue en bleu clair ; transformation en or.
  - Une planche « Ruban de Préparation » les montre dans le ruban à 32 et 40 px, et en détail à 96 px.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (415 → 416), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Générer les icônes H pour toute la barre de l'espace Préparation ».

## alpha-0.2.3.1.16.8.2.415 — 2026-12-17

- Intro d'Accueil : le logo ne « surgit » plus dans le panneau d'identité. Il se déplace jusqu'à son emplacement, et les
  panneaux apparaissent **pendant** son vol (avant, ils n'apparaissaient qu'une fois le logo arrivé, et le logo du panneau
  surgissait d'un coup).
  - `HomeLogoIntro` signale le début du vol (`onFlightStart`) ; `HomePanel` affiche alors panneaux, verre et crédits.
  - La lueur du logo volant s'éteint pendant le trajet, pour que le relais avec le logo du panneau (sans lueur) ne se voie pas.
  - Animations réduites ou intro déjà jouée : inchangé (aucune intro).

`apex/VERSION` n'est pas poussé (dépôt `apex` absent). Non testé à l'écran.

**Justification** : **Correctif** est relevé (1 → 2) : l'intro ne faisait pas ce qui était voulu (logo qui apparaît, panneaux
en retard), c'est une correction de comportement, sans nouvelle fonction. **Add-ins** n'est pas relevé : aucun bouton ni
élément nouveau. Builds relevé aussi (414 → 415). Demande de l'utilisateur : « au démarrage l'icône doit se déplacer ici, pas
apparaître, se déplacer au milieu et disparaître pendant que les panneaux apparaissent ».

## alpha-0.2.3.1.16.8.1.414 — 2026-12-17

- Propositions d'icônes du ruban : nouveau jeu **H, « Couleur libre »**, réservé au ruban et à un affichage en grand. Il a sa
  propre charte.
  - Grille de 48 ; traits fins de 0,4 à 1,2 ; aucune courbe.
  - Une couleur par matière : acier en dégradé, données et machine en bleu, contacts en or, matière imprimée en vert,
    coupure en rouge.
  - Plus de détails : étiquettes, broches, fente et voyant, membrane, ventilateur de tête, couches, plateau chauffant, écran
    et molette.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (413 → 414), le niveau par défaut. Le travail porte sur une proposition hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « plus de couleur. En fait couleur libre, autorisation d'utiliser les
traits fins et tout, puisque ces icônes seront affichées dans la barre supérieure uniquement et en gros ».

## alpha-0.2.3.1.16.8.1.413 — 2026-12-17

- Aucun changement de code : application de bureau Electron relancée sur le serveur Vite du port 8936, fenêtre « Apex Studio »
  ouverte. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (412 → 413), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « encore » (relancer l'app de bureau).

## alpha-0.2.3.1.16.8.1.412 — 2026-12-17

- Propositions d'icônes du ruban : nouveau jeu **G, « Dessin technique coloré »**, variante de F avec sa propre charte.
  - **Plus de détails :** lignes d'écriture sur la feuille et la carte, rebord du tiroir, fente du lecteur, couches de la pièce,
    membrane du haut-parleur.
  - **Aucune courbe :** le Ø devient un octogone, les vis des hexagones, les voyants des carrés.
  - **Deux couleurs qui ont un sens :** bleu acier pour ce qui circule (données, matière, tête) et rouge pour l'état coupé.
    L'orange reste réservé à la mise en valeur.

  F est conservé sur la planche pour comparer. Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé
  (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (411 → 412), le niveau par défaut. Le travail porte sur une proposition hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Et si on mettait un peu de couleur et plus de détails encore dans ces
icônes, avec moins d'arrondis ».

## alpha-0.2.3.1.16.8.1.411 — 2026-12-17

- Propositions d'icônes du ruban, jeu « Dessin technique », « Sons coupés » : la barre du Ø s'arrête au cercle (extrémités
  coupées net) au lieu d'en dépasser en haut à droite et en bas à gauche. Aucune icône du logiciel n'est remplacée.
  `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (410 → 411), le niveau par défaut. Le travail porte sur une proposition hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « ça dépasse toujours », avec des flèches sur les extrémités de la barre
du Ø.

## alpha-0.2.3.1.16.8.1.410 — 2026-12-17

- Propositions d'icônes du ruban, jeu « Dessin technique » :
  - « Enregistrer » : la carte SD est élargie (10 → 12) et porte maintenant 4 broches au lieu de 3 ;
  - « Sons coupés » : les angles du pavillon sont coupés net (jonction en biseau). Le trait ne dépasse plus en pointe en haut
    et en bas.

  Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (409 → 410), le niveau par défaut. Le travail porte sur des propositions hors du
logiciel, dont le code ne change pas. Ni Correctif ni les niveaux au-dessus ne sont relevés : aucun défaut du logiciel n'est
corrigé et rien n'y est ajouté. Demande de l'utilisateur : « Élargir la carte SD pour y mettre 4 broches et ne pas faire dépasser
le strike du panneau du haut parleur ».

## alpha-0.2.3.1.16.8.1.409 — 2026-12-17

- Propositions d'icônes du ruban, jeu « Dessin technique » : l'icône « Sons coupés » reprend la construction du jeu
  « Géométrie » (boîtier, pavillon et Ø) dans le trait de « Dessin technique » (trait de 1,5, boîtier chanfreiné). Le Ø devient le
  symbole du diamètre des plans. Charte du jeu mise à jour. Aucune icône du logiciel n'est remplacée. `apex/VERSION` n'est pas
  poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (408 → 409), le niveau par défaut. Le travail porte sur une proposition hors du
logiciel, dont le code ne change pas. Correctif n'est pas relevé car aucun défaut du logiciel n'est corrigé ; Add-ins et les
niveaux au-dessus ne le sont pas car rien n'est ajouté. Demande de l'utilisateur : « Dans "dessin technique", rendre l'icône du
haut-parleur comme celle de "géométrie" mais avec le skin "dessin technique" ».

## alpha-0.2.3.1.16.8.1.408 — 2026-12-17

- Icônes du ruban : les six propositions refaites. Ce sont maintenant six constructions et six métaphores différentes, et non
  plus six variantes de trait autour des mêmes formes :
  - Tranches (tout en couches horizontales) ;
  - Touches (pictogramme découpé dans une touche de clavier) ;
  - Volumes (isométrie ombrée) ;
  - Géométrie (primitives cercle, carré, triangle) ;
  - Signalétique pleine (aplats évidés, avec une imprimante redessinée en colonne avec bobine) ;
  - Dessin technique (trait fin, chanfreins).

  Les propositions sont sur la planche à part, chacune avec sa charte. Aucune icône du logiciel n'est remplacée tant que
  l'utilisateur n'a pas choisi. `apex/VERSION` n'est pas poussé (dépôt `apex` absent).

**Justification** : seul **Builds** est relevé (407 → 408), le niveau par défaut. Le code et l'aspect du logiciel ne changent pas :
le travail est hors du logiciel (propositions sur une planche). Correctif n'est pas relevé car aucun défaut du logiciel n'est
corrigé ; Add-ins et les niveaux au-dessus ne le sont pas car rien n'est ajouté. Demande de l'utilisateur : « proposer 6 trucs
vraiment différents, pas 6 skins » et « Corriger ça en refaisant 6 designs ».

## alpha-0.2.3.1.16.8.1.407 — 2026-12-17

- Panneau de réglages de Préparation : coin bas droit ramené de 8 à 4 px (sélecteur Global / Par objet aussi), l'ombre portée
  vers le bas l'adoucissant à l'œil : il paraît maintenant du même rayon que le coin haut. Rayon du verre animé d'ouverture
  aligné sur le panneau (`MENU_R` 16 → 8). Non vérifié à l'écran.
- Icônes du ruban : six propositions de charte (Apex+, Dessin technique, Bicolore, Isométrique, Usiné, Signalétique pleine)
  pour les quatre premières icônes (Fichier, Enregistrer, Sons coupés, Imprimante), présentées sur une planche à part avec la
  charte de chacune. Aucune icône du logiciel n'est encore remplacée ; le choix revient à l'utilisateur. `apex/VERSION` non
  poussé (dépôt `apex` absent).

**Justification** : **Correctif** relevé (0 → 1) et **Builds** (406 → 407) : défaut d'aspect corrigé (coin bas plus arrondi que le
coin haut) ; les propositions d'icônes ne changent pas le logiciel. Ni Add-ins ni au-dessus : rien d'ajouté au logiciel. Demandes
de l'utilisateur : « réduire le rayon du congé en bas pour match celui d'en haut » et « proposer 6 nouveaux designs » pour les
4 premières icônes, avec une charte graphique par jeu.

## alpha-0.2.3.1.16.8.0.406 — 2026-12-17

- Ruban : grosses icônes (20 → 32 px), libellés conservés. Boutons de 50 → 66 px de haut (`ApexButton`, variante `ribbon`), zone des
  groupes 74 → 90 px : le ruban passe de 108 à 124 px. Panneaux calés sous lui décalés de 16 px : Accueil (`HomePanel`), panneau et
  fenêtre de détail de l'imprimante, barre des formes d'esquisse, Paramètres (`ParamsPanel`, qui commençait à 82 px sous un ruban
  alors plus bas). Colonne de gauche (collée en haut) inchangée. Non vérifié à l'écran. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (7 → 8) et **Builds** (405 → 406) : changement de taille d'éléments existants, sans fonction
nouvelle ni défaut corrigé. Demande de l'utilisateur : « Augmenter la taille des icônes pour faire de grosses icônes […] mais
laisser les textes ».

## alpha-0.2.3.1.16.7.0.405 — 2026-12-17

- Barre Qualité / Solidité / Vitesse… : menu ouvert, plus de pilule. La barre devient le haut du panneau de réglages (classe
  `.attached` : sans fond ni rayon propres, filet de séparation en dessous), comme le sélecteur Global / Par objet l'est en bas.
  Le panneau commence au haut de la barre (`top` 104 px, `MENU_OFFSET_Y` 21 → 0, marge haute du contenu 55 px) ; l'ombre propre de la
  pilule n'est plus tracée menu ouvert. Menu fermé, la pilule reste telle quelle (c'est ce qui permet de l'ouvrir).
  `CategoriesSidebar.module.scss`, `CategoriesPanels.tsx`, `categoriesMotion.ts`. Non vérifié à l'écran. `apex/VERSION` non poussé
  (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (6 → 7, Correctif remis à 0) et **Builds** (404 → 405) : changement de présentation d'un
élément existant, sans fonction nouvelle (pas Mineur ni au-dessus) ni défaut corrigé (pas Correctif). Demande de l'utilisateur :
« Supprimer cette pilule et faire comme le sélecteur en bas ».

## alpha-0.2.3.1.16.6.3.404 — 2026-12-17

- Le ruban (z-index 100001) recouvrait les fenêtres ouvertes depuis l'interface, dont la bibliothèque de filaments de l'AMS
  (z-index 1100). Calque d'AMS (`AmsOverlays.module.scss`), fond des boîtes de dialogue (`ApexDialogBackdrop.module.scss`) et
  boîte d'avertissement (`ImportantBox.module.scss`) passés à 100002 ; bobine en vol (`SpoolFlight.tsx`) à 100003 pour rester au-dessus.
  Non vérifié à l'écran. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Correctif** relevé (2 → 3) et **Builds** (403 → 404) : défaut de superposition corrigé, sans fonction
nouvelle. Demande de l'utilisateur : « Corriger cette superposition lors du clic sur l'AMS ».

## alpha-0.2.3.1.16.6.2.403 — 2026-12-17

- Colonne de gauche (arborescence des modèles, carte Filament, pilule, menu de réglages, panneau de Prévisualisation, panneau
  Modélisation) remontée jusqu'en haut de la fenêtre : le ruban, centré, ne la recouvre plus. `MODEL_TREE_TOP` 116 → 8, `PILL_TOP`
  212 → 104 (le menu commence à 125 px) ; `ModelStatusBox`, `ModelingSidebar`, `CategoriesSidebar`, `GCodeConversionCard`,
  `spaceMorphGeometry.ts`. Les panneaux s'étendent donc de 108 px de plus vers le haut (Prévisualisation et menu plus hauts).
- Texte du menu de réglages ramené de 15 à 14 px (13 px pour les petites lignes), le précédent étant trop grand. Non vérifié à
  l'écran. Non touchés : panneau imprimante et fenêtre de détail (restent à 116 px), Accueil et Paramètres. `apex/VERSION` non
  poussé (dépôt `apex` absent).

**Justification** : **Correctif** relevé (1 → 2) et **Builds** (402 → 403) : corrige une taille jugée trop élevée et un
chevauchement devenu inutile, sans fonction nouvelle. Demande de l'utilisateur : « Corriger la taille trop élevée du menu de
réglages et autoriser à étendre les menus jusqu'en haut. »

## alpha-0.2.3.1.16.6.1.402 — 2026-12-17

- Pilule des catégories : corrigée. Après l'agrandissement du panneau de réglages (360 px, sans zoom), elle restait réduite (zoom
  ×0,8, 293 px) et plus étroite que le panneau qu'elle surmonte. Elle reprend sa taille pleine (42 px de haut, rayon 18) et la
  largeur du panneau (360 px) ; le panneau retrouve son haut à 233 px (centre de la pilule) et sa marge haute de 33 px. Cotes de
  verre alignées (`PILL` = 360 × 42, `MENU_OFFSET_Y` = 21). Le panneau de Prévisualisation garde le ×0,8. Non vérifié à l'écran.
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Correctif** relevé (0 → 1) et **Builds** (401 → 402) : défaut d'affichage corrigé (pilule plus étroite que
son panneau), sans fonction nouvelle (pas Add-ins ni au-dessus). Demande de l'utilisateur : « Corriger le problème avec la pilule ».

## alpha-0.2.3.1.16.6.0.401 — 2026-12-17

- Ruban centré horizontalement (`left: 0; right: 0; margin: 0 auto; width: fit-content`, `Sidebar.module.scss`).
- Panneau de réglages de Préparation : plus grand, sans zoom (retiré pour lui seul), largeur verrouillée à 360 px (`MENU_W`,
  `MENU_R` = 16 sans échelle) ; pilule des catégories elle aussi à taille pleine et de même largeur (360 px, `PILL`), pour qu'elle épouse le panneau ; texte agrandi (13 → 15 px, 12,5 → 14 px). La pilule et le panneau de Prévisualisation gardent le
  ×0,8. `CategoriesSidebar.module.scss`, `categoriesMotion.ts`, `CategoriesPanels.tsx`. Non vérifié à l'écran.
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (5 → 6) et **Builds** (400 → 401) : changements d'aspect d'éléments existants, sans
fonction nouvelle ni défaut corrigé. Demande de l'utilisateur : « Centrer la barre d'outils et laisser le panneau du bas
(réglages) devenir plus grand. Augmenter la taille du texte dudit panneau. »

## alpha-0.2.3.1.16.5.0.400 — 2026-12-17

- Panneau de réglages de Préparation (`.fusionMenuContainer`) : largeur verrouillée à 293 px écran, celle de l'arborescence
  des modèles et des autres panneaux de la colonne (`width`, `min-width`, `max-width`, `flex: none`) ; la pilule des catégories prend la
  même largeur ; formes de verre alignées (`PILL.w`, `MENU_W`) ; le contenu ne déborde plus horizontalement (`overflow-x: hidden`). `apex/VERSION` non poussé (dépôt
  `apex` absent). Non vérifié à l'écran.

**Justification** : **Add-ins** relevé (4 → 5) et **Builds** (399 → 400) : petite évolution d'un élément existant, sans fonction
nouvelle ni défaut identifié avec certitude (pas Correctif). Demande de l'utilisateur : « Verrouiller la largeur de ce panneau ».

## alpha-0.2.3.1.16.4.0.399 — 2026-12-17

- Panneaux latéraux de Préparation et de Prévisualisation réduits à ×0,8 (`PANEL_ZOOM`, `utils/spaceMorphGeometry.ts` ; `$panel-zoom`,
  `CategoriesSidebar.module.scss`) : pilule des catégories, menu de réglages, panneau de Prévisualisation (parties haute et basse). Zoom
  CSS (et non `transform`, qui casserait le contenu en `position: fixed`) ; les positions restées en pixels écran sont divisées par
  le zoom. Marges intérieures réduites avec le reste. Formes de verre animées alignées (`PILL`, `MENU_W` / `MENU_R` /
  `MENU_OFFSET_Y`, largeur, rayon et partie basse du panneau de Prévisualisation) ; hauteur du menu lue par `getBoundingClientRect`.
  Le menu s'étend jusqu'en bas par `bottom` au lieu d'une hauteur calculée. Non réduits : arborescence des modèles, panneau
  Modélisation, panneau imprimante. **Non vérifié à l'écran** (extension Chrome non connectée).
- Barre Qualité / Solidité / Vitesse… : même design que les onglets du ruban (barre grise depuis le centre au survol, barre
  orange sur la catégorie ouverte, ni fond ni halo, curseur flèche, texte 12 px).
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (3 → 4, Correctif remis à 0) et **Builds** (398 → 399) : changements d'échelle et d'aspect
d'éléments existants, sans fonction nouvelle (pas Mineur ni au-dessus) ni défaut corrigé (pas Correctif). Demandes de
l'utilisateur : « Fais la réduction ×0,8 des panneaux » et « même design que les onglets de la barre supérieure pour la barre
Qualité/solidité/vitesse/etc. ».

## alpha-0.2.3.1.16.3.1.398 — 2026-12-17

- Infobulle de la souris (`CustomTooltip`) : corrigée pour tenir compte de l'origine de la zone de l'interface (portail décalé par
  le bandeau d'avertissement GPU, ~34 px), qui la faisait apparaître trop bas malgré l'écart réduit à 4 px en 397. Constat de
  l'utilisateur : « il n'est toujours pas plus proche ». `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Correctif** relevé (0 → 1) et **Builds** (397 → 398) : défaut de position corrigé, sans fonction nouvelle
(pas Add-ins ni au-dessus).

## alpha-0.2.3.1.16.3.0.397 — 2026-12-17

- Infobulle de la souris (`CustomTooltip`, `Tooltip.module.scss`) : rapprochée de son élément (écart 12 → 4 px) et couleurs
  inversées : verre clair (fond blanc 72 %, flou 8 px, luminosité ×1,4) et texte sombre. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (2 → 3) et **Builds** (396 → 397) : petite évolution d'aspect d'un élément existant, sans
défaut corrigé ni fonction nouvelle. Demande de l'utilisateur : « Rapprocher le tooltip de la souris et inverser ses couleurs
(filtre de couleur clair, texte sombre) ».

## alpha-0.2.3.1.16.2.0.396 — 2026-12-17

- Onglets du ruban (`ApexButton`, variante `tab`) : l'onglet choisi est souligné d'une barre orange ; l'onglet survolé reçoit une
  barre grise qui se déploie depuis son centre (0,22 s), sauf l'onglet choisi, qui ne change pas au survol. Plus de fond ni de
  halo sur les onglets.
- Curseur flèche (et non main) sur les onglets et sur les boutons du ruban (variantes `tab` et `ribbon`).
- Pas fait : réduction ×0,8 des panneaux latéraux de Préparation et de Prévisualisation (marges intérieures réduites aussi),
  demandée plus haut. Leurs cotes sont codées en dur à plusieurs endroits (`CategoriesSidebar.module.scss`,
  `spaceMorphGeometry.ts`, `categoriesMotion.ts`, `CategoriesPanels.tsx`) et les formes de verre animées doivent suivre : à faire
  avec un contrôle visuel. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (1 → 2) et **Builds** (395 → 396) : deux petits changements d'aspect sur des éléments
existants, sans défaut corrigé (pas Correctif) ni fonction nouvelle (pas Mineur ni au-dessus). Demandes de l'utilisateur :
soulignement orange / gris des onglets, et « Curseur flèche sur les onglets et les boutons de la barre ».

## alpha-0.2.3.1.16.1.0.395 — 2026-12-17

- Aucun changement de code : relevé des panneaux concernés par « multiplier par 0,8 l'échelle des panneaux latéraux » avant de
  les modifier (pilule et panneau de réglages de Préparation, panneau de Prévisualisation, panneau Modélisation, panneau
  imprimante, dont les cotes sont aussi codées dans `utils/spaceMorphGeometry.ts` pour les morphings de verre). Question posée à
  l'utilisateur sur les panneaux visés et le sens de « espacement ». `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (394 → 395), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de modifié). Demande de l'utilisateur : « multiplier par 0.8 l'échelle des panneaux
latéraux […] Réduire aussi leur espacement ».

## alpha-0.2.3.1.16.1.0.394 — 2026-12-17

- Ruban : même verre que les panneaux latéraux (réglages, imprimante, Prévisualisation) : teinte `rgba(10, 15, 26, 0.5)`,
  flou 16 px, ombre portée identique, dans tous les espaces. Le filtre clair propre à l'Accueil (`dropdown.home-filter`) n'est
  plus appliqué au ruban. `Sidebar.module.scss`. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Add-ins** relevé (0 → 1, Correctif remis à 0) et **Builds** (393 → 394) : petite évolution d'aspect d'un
élément existant, pas un défaut corrigé (donc pas Correctif seul) ni une fonction nouvelle (donc ni Mineur ni au-dessus).
Demande de l'utilisateur : « La barre d'outils doit avoir la texture des panneaux latéraux ».

## alpha-0.2.3.1.16.0.1.393 — 2026-12-17

- Accueil : les panneaux Liquid Glass ne passent plus sous le ruban. Le conteneur commence à 116 px (ruban de 108 px + 8 px,
  comme `MODEL_TREE_TOP`) au lieu de 82 px + 20 px de marge ; les panneaux sont donc moins hauts. La colonne de gauche
  (identité, projets récents, promesse) s'élargit (`clamp(520px, 40vw, 820px)` au lieu de 520 px), et le panneau des
  remerciements prend la largeur restante (jusqu'à 1100 px). Marge intérieure des petits panneaux 20 → 16 px en haut et en bas.
  `HomePanel.module.scss`, `CreditsPanel.module.scss`. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Correctif** relevé (0 → 1) et **Builds** (392 → 393) : corrige un défaut d'affichage (panneaux superposés
au ruban depuis son arrivée en 389), sans fonction nouvelle, donc ni Add-ins ni au-dessus. Demande de l'utilisateur : « Réduire
la hauteur des éléments Liquid Glass et les étendre sur les côtés pour ne pas superposer avec la barre ».

## alpha-0.2.3.1.16.0.0.392 — 2026-12-17

- Aucun changement de code : diagnostic de l'écran de démarrage resté affiché. Le serveur Vite venait d'être lancé à froid :
  Electron démarré à 18:34:30, première page servie par Vite à 18:35:53 ; la fenêtre « Apex Studio » est apparue vers 18:36:40
  (~2 min), sans erreur côté Vite ni côté Electron, processus de rendu actif (pas figé). Lenteur du premier chargement, pas
  un blocage. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (391 → 392), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (aucun défaut trouvé ni corrigé). Demande de l'utilisateur : « c'est bloqué sur l'écran de
démarrage ».

## alpha-0.2.3.1.16.0.0.391 — 2026-12-17

- Aucun changement de code : serveur Vite (port 8936) et application de bureau Electron
  (`ELECTRON_START_URL=http://localhost:8936 node scripts/run-electron.cjs`) relancés, la session précédente les ayant arrêtés.
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (390 → 391), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « encore » (relancer l'app de bureau).

## alpha-0.2.3.1.16.0.0.390 — 2026-12-17

- Aucun changement de code : le serveur Vite déjà lancé affichait `ENOENT … FileSidebar.tsx` (globals.css) — Tailwind 3
  gardait en cache la liste des fichiers analysés, dont `FileSidebar.tsx` supprimé à la version 389. `tailwind.config.ts`
  touché (date seulement) pour que Tailwind la reconstruise, sans redémarrer le serveur ; globals.css et les modules du ruban
  se compilent de nouveau. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (389 → 390) : aucun code modifié, rien de corrigé dans le logiciel (l'erreur venait du
cache du serveur de développement), donc ni Correctif ni au-dessus. Demande de l'utilisateur : capture de l'erreur
`[plugin:vite:css] ENOENT … FileSidebar.tsx`.

## alpha-0.2.3.1.16.0.0.389 — 2026-12-17

- **Mineur** : les trois barres du haut (barre de fichiers, onglets d'espaces + chemin du projet, barre d'outils du plateau)
  sont regroupées en **un ruban** unique collé au bord haut, à gauche. Rangée d'onglets en texte (logo = Accueil,
  Préparation, Prévisualisation, Modélisation, Dev, Paramètres ; l'onglet actif est rempli en ambre), chemin du projet calé
  à droite ; dessous, des groupes nommés de boutons « icône + libellé » : Projet (Fichier, Enregistrer), Interface (Sons),
  Imprimante (Préparation et Prévisualisation), puis les outils de l'espace courant : Ajouter / Manipuler / Plateau / Vue
  en Préparation, Panneau en Prévisualisation, Modélisation (outils CAD apportés par portail). Rien en Dev, à part les onglets.
- `ApexButton` gagne les variantes `ribbon` (icône au-dessus du libellé) et `tab` (onglet texte) ; les boutons Fichier,
  Auto-disposition et les outils CAD passent sur ce standard (fin de trois boutons écrits à la main).
- Supprimés : `FileSidebar` (+ son style), la déformation de la pilule d'outils entre espaces (`useToolbarGeometry`,
  `toolbarMotion`, colonne de Prévisualisation sous le ViewCube), l'indicateur coulissant des onglets (`indicatorShapes.ts`).
- Panneaux recalés 8 px sous le ruban (108 px) : arborescence des modèles, Profils imprimante, fiche imprimante, panneau et
  barre d'esquisse de Modélisation (`MODEL_TREE_TOP` = `RIBBON_HEIGHT` + 8).
- Non validé à l'écran (aucun navigateur pilotable dans la session). `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : **Mineur** relevé (15 → 16 ; Add-ins et Correctif repartent à 0) : remaniement notable de l'interface
principale, sans fonction nouvelle (tous les boutons existaient), donc ni Moyen ni au-dessus ; plus qu'un simple bouton, donc
pas Add-ins. **Builds** + 1 (388 → 389), fin de message. Demande de l'utilisateur : « Regrouper ces 3 barres en une grande barre
d'outils inspirée de celle-ci, avec les onglets pareils ».

## alpha-0.2.3.1.15.5.0.388 — 2026-12-17

- Aucun changement de code : application de bureau Electron lancée sur le serveur Vite du port 8936
  (`ELECTRON_START_URL=http://localhost:8936 node scripts/run-electron.cjs`), fenêtre « Apex Studio » ouverte.
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (387 → 388), niveau par défaut d'une fin de message sans changement de code ;
Correctif et au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « ne s'est pas lancé (lancer l'app
de bureau) ».

## alpha-0.2.3.1.15.5.0.387 — 2026-12-17

- Aucun changement de code : serveur de développement Vite lancé sur le port 8936 (`pnpm exec vite --port 8936 --strictPort`).
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : seul **Builds** relevé (386 → 387), niveau par défaut d'une fin de message sans changement de code ;
Correctif et les niveaux au-dessus non relevés (rien de corrigé ni d'ajouté). Demande de l'utilisateur : « lancer Apex sur 8936 ».

## alpha-0.2.3.1.15.5.0.386 — 2026-12-11

- **Add-ins** : dans tous les menus déroulants (Fichier, Arranger, menu contextuel du plateau et des projets, `ApexSelect`,
  légende de Prévisualisation), l'entrée cliquable survolée glisse de 4 px vers la droite (0,22 s) et revient lentement (0,55 s,
  courbe amortie) : balayer le menu à la souris laisse une traîne fluide. Désactivé sous `prefers-reduced-motion`. Un seul
  endroit : le mixin `item` de `styles/_dropdown.scss` ; la cascade d'apparition passe de `both` à `backwards` pour ne plus figer
  `translate` après l'apparition. Seules les entrées texte (mixin `item`) bougent, pas les curseurs ni les cases. Non vérifié à
  l'écran. `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : niveau **Add-ins** relevé (4 → 5), car c'est une animation ajoutée à des entrées existantes, sans défaut
corrigé (Correctif non relevé) ni fonction nouvelle (Mineur et au-dessus non relevés). Builds 385 → 386. Demande de l'utilisateur :
« dans les dropdowns, l'élément survolé se décale légèrement vers la droite avec une animation, avec de l'inertie au retour ».

## alpha-0.2.3.1.15.5.0.386 — 2026-12-11

- **Add-ins** : surbrillance du type de ligne en cours (Prévisualisation) : le fond passe de l'ambre au **gris clair**
  (`ui.$surface-hover`), seul le libellé reste orange — `.current` de `GCodeLineTypeLegend.module.scss`. Non vérifié à l'écran.
  `apex/VERSION` non poussé (dépôt `apex` absent).

**Justification** : niveau **Add-ins** relevé (4 → 5), car c'est une retouche visuelle de la surbrillance ajoutée en 385, sans
défaut corrigé (Correctif non relevé) ni fonction nouvelle (Mineur et au-dessus non relevés). Builds 385 → 386. Demande de
l'utilisateur : « Pour la surbrillance : seul le texte doit être orange, le surlignage doit être gris clair ».
## alpha-0.2.3.1.15.4.0.385 — 2026-12-11

- **Add-ins** : en Prévisualisation, la ligne du **type de ligne en cours** (mouvement à la position de lecture) est mise en
  surbrillance dans la légende (fond et libellé ambre, `.current` de `GCodeLineTypeLegend.module.scss`, prop `currentType`
  alimentée par `gp.currentMove.type`). Le bouton de sélection d'un point de trajectoire quitte la légende pour le **bas du panneau
  du bas**, sous les préréglages de vitesse (`GCodeSpeedSelector`), devient un `ApexButton` (fin du bouton écrit à la main
  `.pickButton`) et s'appelle « Sélectionner un point de trajectoire à inspecter ». Non vérifié à l'écran. `apex/VERSION` non
  poussé (dépôt `apex` absent). Hors de ce changement, déjà présents : 1 test (`orcaRotateGizmo`) et des erreurs de typage en
  échec, régressions de taille sur `Index` et `useThumbnailOrbit`.

**Justification** : niveau **Add-ins** relevé (3 → 4), car il s'agit d'une surbrillance ajoutée et d'un bouton déplacé/renommé,
sans défaut corrigé (Correctif non relevé) ni fonction nouvelle d'ampleur (Mineur et au-dessus non relevés). Builds 384 → 385.
Demande de l'utilisateur : « mettre en surbrillance le type de ligne actuellement en cours dans la prévisualisation. Déplacer le
bouton trajectoire à sélectionner en bas et le renommer en "Sélectionner[...] à inspecter" ».
## alpha-0.2.3.1.15.3.0.384 — 2026-12-11

- **Add-ins** : dans l'animation du tranchage après la tétraédralisation, la disparition ne balaie plus le maillage le long de X :
  les tétraèdres disparaissent un à un dans un **ordre aléatoire** (tirage propre à chaque tétraèdre, indépendant de l'ordre
  d'assemblage), toujours entre 8 et 20 s et chacun d'un coup. La réapparition (de bas en haut, le long de Z) est inchangée —
  `tetPreviewShaders.ts`, test ajouté dans `tetPreviewShaders.test.ts`. Non vérifié à l'écran.

**Justification** : niveau **Add-ins** relevé (2 → 3), car c'est une retouche d'une animation existante, sans défaut corrigé
(Correctif non relevé) ni fonction nouvelle (Mineur et au-dessus non relevés). Builds 383 → 384. Demande de l'utilisateur : « la
disparition doit se faire non plus de l'axe X, mais tétraèdre par tétraèdre aléatoirement ; la réapparition reste inchangée ».
## alpha-0.2.3.1.15.2.0.383 — 2026-12-11

- **Add-ins** : en Prévisualisation, le bouton « Sélectionner un point de trajectoire à visualiser » est plus petit (texte 10 px,
  largeur de son libellé, centré), sans contour, et toujours posé au pied de la partie haute du panneau, même quand la légende est
  courte (aucun G-code chargé) — `.pickButton` de `GCodeLineTypeLegend.module.scss`. Non vérifié à l'écran.

**Justification** : niveau **Add-ins** relevé (1 → 2), car c'est une retouche d'un bouton existant, sans défaut corrigé (Correctif
non relevé) ni fonction nouvelle (Mineur et au-dessus non relevés). Builds 382 → 383. Demande de l'utilisateur : « Réduire la taille
de ce bouton, supprimer son contour et le remettre en bas » (capture du bouton dans le panneau fusionné).

## alpha-0.2.3.1.15.1.0.382 — 2026-12-11

- **Add-ins** : en Prévisualisation, les deux panneaux de gauche (légende / onglets en haut, infos G-code + buse + vitesse en
  bas) n'en font plus qu'**un**, **collé au bord gauche** de la fenêtre comme le menu de catégorie (coins droits seuls arrondis,
  bord droit inchangé à 452 px). Un seul verre (`.previewPanelUpper`, à la hauteur des deux parties, sans l'espace de 16 px qui les
  séparait) ; la partie basse est un calque sans fond posé sur son bas, séparé par un filet. Les morphs suivent : la pilule
  s'étire jusqu'au bord puis le panneau s'allonge vers le bas (plus de mitose), l'onglet Édition garde la forme du panneau (courte
  pause de 120 ms au lieu de 1,3 s de fusion), le morph vers Modélisation part du panneau entier ; les scènes des verres animés
  partent du bord de la fenêtre (`previewMorphStage`, `modelingMorphStage`). La carte de conversion remonte de 16 px.
  `previewTabLayout` (devenu inutile) est retiré ; nouveau test `spaceMorphGeometry.test.ts` (11 cas). En passant :
  complexité de `categoriesPreviewState.ts` ramenée sous la limite (bascule instantanée extraite). Non vérifié à l'écran.

**Justification** : niveau **Add-ins** relevé (0 → 1 ; Correctif reste à 0), car c'est un réaménagement d'un élément d'interface
existant, sans fonction nouvelle ni défaut corrigé ; Mineur et au-dessus non relevés : aucune fonction notable ajoutée. Builds
381 → 382. Demande de l'utilisateur : « Fusionner et ancrer au bord ces deux panneaux » (capture des panneaux de Prévisualisation).

## alpha-0.2.3.1.15.0.0.381 — 2026-12-10

- **Mineur** : Apex peut être produit pour **macOS** (Mac à puce Apple), moteur compris, sans Mac : workflow GitHub Actions
  « macOS (testeurs) » (`.github/workflows/mac.yml`), qui sort un `.dmg` signé en ad hoc dans les artefacts. Le moteur, qui
  n'était empaqueté pour aucun système, l'est pour macOS par `scripts/package-engine-mac.sh` (Python autonome figé par SHA-256,
  dépendances de `requirements.lock` vérifiées, noyau `apex_core` compilé, lanceur `apex-engine` à l'emplacement que l'interface
  attend déjà). `scripts/assemble-mac-app.sh` ajoute modules natifs et moteur à l'app, la signe et fait l'image disque.
  `native/build.cjs` et `native/CMakeLists.txt` construisent aussi sous macOS et Linux (chemin Windows inchangé, vérifié).
  Côté moteur (branche `mac-build` d'`apex-engine`) : `scripts/build_cpp.py` hors Windows et job CI macOS ARM. Mode d'emploi :
  `docs/MAC_BUILD.md` ; décision : ADR 0008. Non vérifié sur un vrai Mac à l'écran (le workflow essaie le moteur et le démarrage
  de l'app).

**Justification** : niveau **Mineur** relevé (14 → 15 ; Add-ins et Correctif repartent à 0), car c'est une fonction notable
(une nouvelle plateforme livrable), sans nouvel espace ni nouveau moteur : Moyen, Majeur et Global non relevés. Builds 380 → 381
(numéro commun : le moteur était à `…14.18.1.380`). Demande de l'utilisateur : « Carte blanche temporaire donnée », pour compiler
Apex, moteur compris, à destination d'un testeur sous macOS alors que seuls des appareils Windows sont disponibles. Les trois
réponses précédentes (questions sur la compilation, le Mac, le verre natif) n'avaient pas été versionnées.

## alpha-0.2.3.1.14.18.1.378 — 2026-12-10

- **Correctif** : l'interrupteur « Surface-conformal » (Préparation, Element Ardor) envoie désormais le relief façon Element Aeolis (`relief: {}`, limite #103 du moteur) en plus du lissage (`skin: {}`), que le moteur ne garde alors qu'en dernier recours sur les dessus que le relief n'épouse pas (`src/utils/ardorSkin.ts`, test mis à jour). Jusqu'ici il n'envoyait que `skin` : la peau par zones seule, en morceaux sur le bastingage arrière du Benchy, alors que l'utilisateur attendait le relief. Éteint, ni `skin` ni `relief` ne part. Schéma resynchronisé avec le moteur (`relief.angle_deg` 45 → 70 par défaut, moteur 7937d7b0) ; contrat inchangé (20). Import inutilisé retiré de `ardorSkin.test.ts`.

**Justification** : niveau Correctif relevé (377 → Correctif 1, Builds 378), car c'est un défaut corrigé (l'option n'activait pas le mécanisme attendu), sans élément d'interface ajouté ; Add-ins et au-dessus non relevés : aucun bouton ni réglage nouveau. Demande de l'utilisateur : « Autorisation temporaire d'accès en lecture-écriture au programme de l'interface OUVERTE. Corriger le problème, puis lancer Apex sur le port 8800 ». Numéro commun repris de l'interface (en avance sur le moteur, `alpha-0.2.3.1.14.13.8.375`) ; `config/APEX_VERSION` du moteur aligné. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent). Restent hors de cette correction : 1 test du gizmo de rotation en échec et 10 erreurs de typage, déjà présents.

## alpha-0.2.3.1.14.18.0.377 — 2026-12-09

**Niveau relevé : Builds (376 → 377).** Demande de l'utilisateur : « encore » (relancer Apex ; fenêtre précédente fermée normalement, code 0). Aucun changement de code : Builds est le niveau par défaut. Correctif non relevé (aucun bug corrigé), Add-ins non relevé (rien ajouté), niveaux supérieurs non relevés (aucune évolution). `apex/VERSION` rattrapé (il était resté à `…14.16.0.375`, la 376 n'avait pas été poussée).

## alpha-0.2.3.1.14.18.0.376 — 2026-12-09

- **Add-ins** : l'interface passe au **contrat 20** du moteur (moteur local `0ba8149d`, 40 commits d'avance sur `apex-engine` distant) : `APEX_CONTRACT_VERSION = 20`, `pnpm schema:sync` et `pnpm vectors:sync`. Contrat 19 : le relief (`relief`) redevient une option, `null` par défaut. Contrat 20 : trous plus fins que la maille plus remplis, peau sans cordon le long des coutures. Aucun champ ajouté depuis le contrat 18. En conséquence, l'interrupteur « Surface-conformal » (`skin`) est remis **actif par défaut** (`ardorSkin.ts` et ses tests) : éteint, plus aucun lissage des dessus ne s'appliquait depuis le contrat 19. Niveau : Add-ins (comme les contrats 17 et 18) ; Correctif et niveaux supérieurs non montés. Numéro : le plus haut des deux lignées parallèles (`…14.17.0.373` et `…14.16.0.375`) → Add-ins 18, Builds 376. Demande : « Mettre ça au contrat 20 ». `apex/VERSION` non poussé.

## alpha-0.2.3.1.14.16.0.375 — 2026-12-09

**Niveau relevé : Builds (374 → 375).** Demande de l'utilisateur : « encore » (relancer Apex, fenêtre fermée normalement, code 0). Aucun changement de code : Builds est le niveau par défaut. Correctif non relevé (aucun bug corrigé), Add-ins non relevé (rien ajouté), niveaux supérieurs non relevés (aucune évolution).

## alpha-0.2.3.1.14.16.0.374 — 2026-12-08

**Niveau relevé : Builds (373 → 374).** Demande de l'utilisateur : « encore » (relancer Apex, fenêtre fermée normalement, code 0). Aucun changement de code : Builds est le niveau par défaut. Correctif non relevé (aucun bug corrigé), Add-ins non relevé (rien ajouté), niveaux supérieurs non relevés (aucune évolution).

## alpha-0.2.3.1.14.16.0.373 — 2026-12-08

**Niveau relevé : Builds (372 → 373).** Demande de l'utilisateur : « encore » (relancer Apex). Le numéro de départ est 372 (Add-ins 16, déjà relevé dans package.json par un autre travail, absent d'apex/VERSION qui était à 371) : le plus haut s'applique (§9.1), apex/VERSION est rattrapé. Aucun changement de code ici : Builds est le niveau par défaut. Correctif, Add-ins et niveaux supérieurs non relevés (rien corrigé, rien ajouté).

## alpha-0.2.3.1.14.17.0.373 — 2026-12-09

- **Add-ins** : l'interrupteur « Surface-conformal » (lissage `skin`) est ÉTEINT par défaut : l'interface n'envoie plus `skin` au moteur, qui applique le relief (contrat 18). Un choix « actif » déjà mémorisé est respecté ; `ardorSkin.ts` et ses tests adaptés. Conséquence connue : sans `skin`, les dessus que le relief n'épouse pas (`relief.fallback`) ne reçoivent plus le lissage de dernier recours. Niveau : Add-ins (changement d'un réglage par défaut, rien n'était cassé) ; Correctif et niveaux supérieurs non montés. Demande : « Cesser de l'envoyer » (skin). `apex/VERSION` non poussé.

## alpha-0.2.3.1.14.16.0.372 — 2026-12-08

- **Add-ins** : l'interface passe au **contrat 18** du moteur (relief façon Element Aeolis, limite #103, actif par défaut côté moteur) : `APEX_CONTRACT_VERSION = 18` (`src/utils/engineContract.ts`), `pnpm schema:sync` et `pnpm vectors:sync` (nouveau type `ReliefParams`, champs `relief`, `toolpath2d.on_layer`, `support_check.previous_layers_only`). Copie faite depuis le moteur local `fb9a31ae` (29 commits d'avance sur `apex-engine` distant, contrat 18 pas encore publié là). Le lissage `skin` reste envoyé tel quel (le moteur l'ignore quand le relief est construit) ; aucun réglage `relief` n'est encore exposé. Niveau : Add-ins, comme pour le contrat 17 (…329) ; Correctif non monté (aucun bug corrigé), niveaux supérieurs non montés (aucune fonction nouvelle côté interface). Demande : « Analyser le repo distant et passer l'interface au contrat 18 ». `schema:check`, `vectors:check` passent ; `typecheck` (11 erreurs) et 1 test (`orcaRotateGizmo`, `window` absent) échouent dans des fichiers non touchés. `apex/VERSION` non poussé.

## alpha-0.2.3.1.14.15.0.371 — 2026-12-07

**Niveau relevé : Builds (370 → 371).** Demande de l'utilisateur : « encore » (relancer Apex, fenêtre fermée normalement, code 0). Aucun changement de code : Builds est le niveau par défaut. Correctif non relevé (aucun bug corrigé), Add-ins non relevé (rien d'ajouté), niveaux supérieurs non relevés (aucune évolution).

## alpha-0.2.3.1.14.15.0.370 — 2026-12-07

- **Builds** : relance d'Apex en mode développement (`low_gpu_pwr=0`), aucun code modifié. Niveau : Builds seul (niveau par défaut) ; Correctif et au-dessus non montés, rien de corrigé ni ajouté. Demande : « encor » (encore), relancer Apex. Numéro : `package.json` et `apex/VERSION` à `…369`.

## alpha-0.2.3.1.14.15.0.369 — 2026-12-07

- **Builds** : relance d'Apex en mode développement (`low_gpu_pwr=0`) pour voir le splash modifié (tonnerre seul, sphère en haut à droite), aucun code modifié. Niveau : Builds seul (niveau par défaut) ; Correctif et au-dessus non montés, rien de corrigé ni ajouté. Demande : « Relancer Apex ». Numéro : `package.json` et `apex/VERSION` à `…368`.

## alpha-0.2.3.1.14.15.0.368 — 2026-12-07

- **Add-ins** : écran de démarrage — (1) la nappe grave `splash-sound-grave.mp3` est retirée (seul le coup de tonnerre reste ; fichier supprimé, `SPLASH_SOUNDS` réduit à un son dans `electron/splash-process.cjs`) ; (2) la sphère passe en haut à droite de la carte (`CENTER` de `electron/splash-sphere.cjs` : y 200 → 105, ~9 px de marge en haut et à droite). Niveau : Add-ins, petit changement de l'existant sans bug corrigé ; Correctif non monté (rien n'était cassé), niveaux au-dessus non montés (pas de fonction nouvelle). Demande : « Supprimer le son en plus du tonnerre et aligner la sphère en haut à droite ». Non vérifié à l'écran ni à l'oreille. Numéro : `package.json` et `apex/VERSION` étaient tous deux à `…14.14.4.367`.

## alpha-0.2.3.1.14.14.4.367 — 2026-12-07

- **Builds** : relance d'Apex en mode développement (`low_gpu_pwr=0`), aucun code modifié. Niveau : Builds seul (niveau par défaut, rien d'autre à monter) ; Correctif et au-dessus non montés, aucun défaut corrigé ni ajout. Demande : « encore », relancer Apex. Numéro repris du plus élevé (`package.json` `…366` > `apex/VERSION` `…363`), §9.1.

## alpha-0.2.3.1.14.14.4.366

Splash : la nappe grave `synthwave_grave.mp3` (copiée en `electron/splash-sound-grave.mp3`) est jouée en même temps que le coup de tonnerre, à l'apparition de la sphère (`electron/splash-process.cjs` : les deux sons sont décodés puis lancés au même instant du contexte audio).

**Justification** : Builds seul (niveau par défaut) : ajout d'un son à une séquence existante, sans fonction nouvelle pour l'utilisateur ; niveaux supérieurs non montés. Demande : « synthwave_grave.mp3 : lire en même temps que l'éclair ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent). Licence du mp3 non vérifiée.

## alpha-0.2.3.1.14.14.4.365

Fin du démarrage : la fenêtre principale est mise au premier plan de force (`app.focus({ steal: true })`, passage bref en « toujours au-dessus », `moveTop`) une fois le splash fermé (`electron/main.cjs`).

**Justification** : Builds seul (niveau par défaut) : ajustement du démarrage, sans nouvelle fonction ; niveaux supérieurs non montés. Demande : « Une fois qu'Apex a fini de démarrer, mettre sa fenêtre principale au premier plan ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.364

Icône de la barre des tâches (`electron/icon-256.png`, `installer/electron/icon-256.png`) : plus de pastille sombre, le logo seul (blanc, fond transparent) occupe presque toute l'icône, donc nettement plus grand et plus léger.

**Justification** : Builds seul (niveau par défaut) : remplacement d'un visuel, sans bug ni fonction ; niveaux supérieurs non montés. Demande : « Agrandir l'icône dans la barre des tâches et lightweight l'icône ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.363 — 2026-12-07

- **Builds** : relance d'Apex en mode développement (`low_gpu_pwr=0`), aucun code modifié. Niveau : Builds seul (niveau par défaut, rien d'autre à monter) ; Correctif et au-dessus non montés, aucun défaut corrigé ni ajout. Demande : « encore », relancer Apex. Numéro repris du plus élevé (`package.json` `…362` > `apex/VERSION` `…357`), §9.1.

## alpha-0.2.3.1.14.14.4.363 — 2026-12-07

L'intro d'Accueil ne démarre que lorsque le splash est fini et que la fenêtre est au premier plan. Le processus principal donne le focus à la fenêtre et signale la fin du splash (`apex-splash-done`, `window.__apexSplashDone`) ; l'interface attend ce signal, le focus et la visibilité de la page (`useIntroReady`, `canPlayIntro`, testé). Hors Electron (navigateur de développement), pas de splash à attendre.

**Justification** : Builds seul (niveau par défaut) : condition de départ de l'intro de la version précédente, sans fonction nouvelle ni bug corrigé ; niveaux supérieurs non montés. Demande : « ne lancer l'animation que lorsque la fenêtre est au premier plan et que le splash est fini de charger ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.362 — 2026-12-07

Intro d'Accueil : pendant le gros logo, le panneau des remerciements (la grosse carte) et les barres d'outils (onglets en haut, fichiers à gauche) ne sont plus affichés ; ils apparaissent quand le logo a rejoint sa place. Barres masquées par l'attribut `data-apex-intro-hide` et la règle `html[data-home-intro]` (`index.css`).

**Justification** : Builds seul (niveau par défaut) : ajustement de la séquence d'intro de la version précédente, sans nouvelle fonction ; niveaux supérieurs non montés. Demande : « ne pas afficher la grosse carte, ni les barres d'outil pour l'instant ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.361 — 2026-12-07

L'intro « gros logo » est déplacée de l'écran de démarrage vers l'écran d'accueil. Splash : retour à l'état de la version 359 (logo animé à gauche de « APEX », joué à l'ouverture, sphère inchangée ; la version 360 est annulée). Accueil : au premier affichage de chaque lancement, seul le gros logo joue son animation au centre, se réduit à sa place dans le panneau « Apex Studio », puis le reste de la page apparaît en fondu. Animation extraite dans `utils/apexLogoAnimation.ts` (testée), composant `ApexLogo`, intro `HomeLogoIntro`, panneau `HomeIdentity`.

**Justification** : Builds seul (niveau par défaut) : correction de l'endroit d'une séquence visuelle demandée à la version précédente, aucun défaut ni fonction ajoutée au sens de Correctif/Add-ins ; niveaux supérieurs non montés. Demande : « pas l'écran de démarrage, l'écran d'accueil ; le splash comme avant mon dernier message ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.360 — 2026-12-07

Écran de démarrage : à l'ouverture, seul le gros logo (centré) joue son animation ; il se réduit ensuite à sa place et le reste (nom, version, état) apparaît en fondu. L'animation démarre à l'apparition de la carte (signal du main, `window.apexStart`), et la sphère n'est préparée qu'après l'intro.

**Justification** : Builds seul (niveau par défaut) : séquence d'affichage du splash, ni défaut corrigé ni fonction utilisateur nouvelle ; Add-ins et au-dessus non montés. Demande : « au démarrage, afficher juste le gros logo avec son animation, puis le réduire et afficher les autres éléments ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.359 — 2026-12-07

Le logo Apex animé (tracé du triangle, emboîtement de la flèche, déploiement) est joué une fois à l'ouverture de l'écran de démarrage (`electron/splash.html`), à gauche du mot « APEX » ; image fixe si l'animation est réduite par le système.

**Justification** : Builds seul (niveau par défaut) : ajout visuel sur l'écran de démarrage, ni défaut corrigé ni fonction utilisateur nouvelle ; Add-ins et au-dessus non montés. Demande : « Mets l'animation sur le splash ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent).

## alpha-0.2.3.1.14.14.4.358 — 2026-12-07

Nouveau logo Apex (triangle + flèche, image finale de l'animation d'intro fournie) à la place de l'ancien : `public/logo.svg` (barre d'onglets, Accueil), `installer/res/logo.svg` et `installer/src/res/logo.svg`, `public/mini-logo.png` (barre de titre), `electron/icon-256.png` (icône de l'app et de l'installateur).

**Justification** : Builds seul, niveau par défaut : remplacement d'un visuel, aucun défaut corrigé ni fonction ajoutée ; Correctif et au-dessus non montés. Demande : « Remplacer toutes les occurrences du logo Apex par celui-ci ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.14.14.4.357 — 2026-12-07

- **Builds** : relance d'Apex en mode développement (`low_gpu_pwr=0`), aucun code modifié. Niveau : Builds seul, c'est le niveau par défaut quand il n'y a rien d'autre à monter ; Correctif et au-dessus non montés, aucun défaut corrigé ni ajout. Demande de l'utilisateur : « encpr » (encore), relancer Apex. Numéro repris du plus élevé entre `package.json` (`…14.14.4.356`) et `apex/VERSION` (`…14.11.0.332`), règle §9.1.

## alpha-0.2.3.1.14.14.4.356 — 2026-12-04

Correctif : la vue orbitale tourne autour du croisement des trois axes du plateau (à mi-hauteur du volume ; au sol en Modélisation) et non plus autour de la cible de la caméra, que le pan, le zoom et l'orbite à la souris déplacent. Les anneaux sont centrés sur ce point, qui reste à la même place à l'écran pendant l'orbite. Calcul commun avec l'orbite à la souris (`followOrbit`, `orbitMath.ts`), dont le centre est inchangé. Vérifié dans Electron en Prévisualisation sur les trois axes ; tests ajoutés.

**Justification** : Correctif : corrige un défaut, sans fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de tâche). Demande : « la vue orbitale semble ne pas tourner autour du point de croisement des 3 axes ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.14.3.355 — 2026-12-04

Correctif : les poignées de mise à l'échelle se saisissent là où elles sont affichées quand l'échelle de rendu n'est pas 1 (mise à l'échelle de l'écran différente de 100 %). Utilitaire commun `utils/screenSize.ts`, partagé avec la vue orbitale ; gestion des clics du gizmo découpée. Test ajouté (sans Electron : échelle simulée).

**Justification** : Correctif : corrige un défaut, sans fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté. Demande : « corrige aussi les poignées de mise à l'échelle dans orcaScaleGizmo.ts ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.14.2.354 — 2026-12-03

Correctif : la vue orbitale ne démarrait pas en Prévisualisation. Le clic sur les flèches de sens comparait des pixels de rendu à la position de la souris à l'écran ; la Prévisualisation étant rendue à ×1,25, la zone cliquable était décalée des flèches (même défaut ailleurs avec une mise à l'échelle Windows différente de 100 %). Les anneaux masqués ne captent plus les clics. Test `orbitViewGizmo.test.ts` ajouté (échoue sans la correction) ; vérifié dans Electron par un clic sur une flèche affichée.

**Justification** : Correctif : corrige un défaut, sans fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de tâche). Demande : « la vue orbitale ne démarre pas dans l'espace Prévisualisation ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.14.1.353 — 2026-12-03

Correctif : à l'ouverture d'un projet, son G-code (`Metadata/plate_1.gcode`) est toujours relu en Prévisualisation et remplace celui qui était affiché ; auparavant il était ignoré et un réenregistrement le perdait. Un projet ne contenant qu'un G-code s'ouvre aussi ; si le G-code est illisible, Ctrl+S ne réécrit pas le fichier d'origine. Add-ins : réglage Paramètres › Projet « Enregistrer le G-code dans le projet » (activé par défaut). Tests ajoutés ; pas encore validé dans Electron.

**Justification** : Add-ins : nouveau réglage (Correctif repart à 0) ; puis Correctif : le G-code enregistré n'était pas relu ; rien ne justifie Mineur ou au-dessus ; Builds incrémenté. Demande : « Toujours les relire à l'ouverture. Proposer l'enregistrement comme option dans les paramètres. » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.13.4.352 — 2026-12-03

Builds : vérification de l'enregistrement des G-codes dans le projet : le G-code affiché est écrit dans le 3MF (`Metadata/plate_1.gcode`) mais n'est pas relu à l'ouverture. Aucun code modifié.

**Justification** : Builds seul : lecture et explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Les Gcodes générés sont-ils enregistrés dans le projet ? ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.13.4.351 — 2026-12-03

Assistant vocal : retrait de la ligne d'identité ajoutée à la consigne du modèle de texte. Elle faisait dire « Je suis Assistant » hors sujet (comparaison sur 96 questions, modèle de 1,7 milliard : 7 réponses avec la ligne, 0 sans ; note 70/96 contre 74/96). La réponse fixe aux questions d'identité (`fixed_replies.py`) reste. Test ajouté ; tests Python réussis.

**Justification** : Correctif : corrige une régression introduite en `…14.11.2.334` ; aucune fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de tâche). Demande : suite de la comparaison des modèles, retrait annoncé si la vérification confirmait le défaut. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.13.3.350 — 2026-12-03

Builds : résultats de la comparaison des modèles de texte (batterie de 96 questions, `experiments/bench_models.json`) : 1,7 milliard 69/96, 4 milliards 79/96, 9 milliards (Qwen3.5) 69/96. Régression repérée : la ligne d'identité ajoutée à la consigne fait dire « Je suis Assistant » hors sujet au 1,7 milliard (vérification avec et sans la ligne en cours). Aucun code modifié.

**Justification** : Builds seul : mesure et compte rendu, rien de corrigé ni ajouté dans ce message, donc ni Correctif ni au-dessus. Demande : comparaison des modèles 1,7, 4 et 9 milliards. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.13.3.349 — 2026-12-03

Correctif : dans la fenêtre de tranchage, l’étape « Trajectoire machine » s’appelle désormais « Génération des données de parcours d’outil ». Libellé de l’interface seulement ; celui du journal du moteur est inchangé.

**Justification** : Correctif : retouche d’un libellé existant, rien d’ajouté, donc ni Add-ins ni au-dessus ; Builds incrémenté. Demande : « renommer l’étape en "Génération des données de parcours d’outil." ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.13.2.348 — 2026-12-03

Correctif : Ctrl+S enregistre le projet et retire l’astérisque. Dans l’application livrée, la touche était bloquée avec les raccourcis du navigateur et n’arrivait pas à l’interface (liste déplacée dans `electron/browser-shortcuts.cjs`). Un déplacement enregistré juste après le geste ne remet plus l’astérisque. Tests ajoutés ; pas encore validé dans Electron.

**Justification** : Correctif : deux bogues corrigés, aucun élément nouveau, donc ni Add-ins ni au-dessus ; Builds incrémenté. Demande : « Ctrl-S doit désactiver l’astérisque et enregistrer les changements du projet ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.13.1.347 — 2026-12-03

Add-ins : la touche A, en Préparation, dispose automatiquement tous les modèles du plateau (inactive pendant la saisie de texte ou une boîte de dialogue ; Ctrl+A reste « Tout sélectionner » ; ajoutée à la page Raccourcis). Correctif : le bouton « Nouveau projet » de l'Accueil repart réellement à vide (modèles et historique Ctrl+Z, G-code affiché, paramètres du projet, chemin du fichier). Si le projet a des modifications non enregistrées, une fenêtre propose Annuler, Ne pas enregistrer ou Enregistrer ; un enregistrement annulé ou en échec n'efface rien. Tests ajoutés ; pas encore validé dans Electron.

**Justification** : Add-ins : nouveau raccourci clavier (Correctif repart à 0) ; puis Correctif : bouton qui ne faisait pas ce qu'il annonçait ; pas de fonction justifiant Mineur ou au-dessus ; Builds incrémenté. Demandes : « corrige le bouton « Nouveau projet » » et « La touche A cause dans l'espace préparation l'organisation de tous les modèles sur le plateau ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.12.0.346 — 2026-12-03

Builds : explication de ce que fait Ardor à l’étape « Trajectoire machine » (étape 8 du moteur). Aucun code modifié.

**Justification** : Builds seul : lecture et explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Que fait Ardor à l’étape "trajectoire machine" ? ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.12.0.345 — 2026-12-03

Add-ins : une astérisque suit le nom du projet (au-dessus des onglets) tant qu'il a des modifications non enregistrées. Elle disparaît après un enregistrement ou à l'ouverture d'un projet sur un plateau vide. Annuler et rétablir (modèles et édition du G-code) marquent aussi le projet modifié ; une modification faite pendant l'écriture du fichier le laisse « modifié ». Tests ajoutés ; pas encore validé dans Electron.

**Justification** : Add-ins : petit élément nouveau dans l'interface, donc plus que Correctif (remis à 0), et pas une fonction justifiant Mineur ou au-dessus ; Builds incrémenté. Demande : « Mettre une astérisque lorsque le projet a été modifié depuis le dernier enregistrement ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.344 — 2026-12-03

Builds : lancement de la comparaison des modèles de texte de 1,7, 4 et 9 milliards (banc `research/assistant/experiments/bench_models.py`, même batterie que le cache). Résultats à venir ; aucun code de l'application modifié.

**Justification** : Builds seul : mesure et outil d'essai hors de l'application, donc ni Correctif ni au-dessus. Demande : « oui, lance la comparaison des modèles 1,7, 4 et 9 milliards ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.343 — 2026-12-03

Builds : échange sur un gros modèle réservé aux machines capables (conditions d'accès, téléchargement facultatif). Aucun code modifié.

**Justification** : Builds seul : avis et proposition, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « sinon, je pourrais mettre un gros modèle et ne le rendre accessible qu'aux personnes qui peuvent ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.342 — 2026-12-03

Builds : recherche sur la répartition de la mémoire vidéo (enquête Steam de novembre 2026) et sur la part des utilisateurs capables d'exécuter les modèles de 4 et 9 milliards. Aucun code modifié.

**Justification** : Builds seul : recherche et explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « mon public cible va-t-il avoir tendance à avoir des cartes plus puissantes ? Quelle proportion aura une carte capable d'exécuter le 4B ? Et le 9B ? » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.341 — 2026-12-03

Builds : échange sur la configuration minimale de l'Assistant (GTX 1050 Ti) et sur les cartes puissantes (socle identique, enrichissements par paliers). Aucun code modifié.

**Justification** : Builds seul : avis et proposition, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « ça doit tourner sur gtx1050 ti (pas en dessous) et avoir les mêmes performances partout […]. Mais dois-je pénaliser les propriétaires de super-GPUs ? » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.340 — 2026-12-03

Builds : explication des règles et expressions régulières, du fonctionnement d'un assistant vocal à intentions (avant les modèles de langage) et d'un couplage avec le modèle de texte. Aucun code modifié.

**Justification** : Builds seul : explication et proposition, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « les règles et expressions régulières ça marche comment ? […] comment fonctionne-t-il ? Si on couple ça et un modèle de langage… » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.339 — 2026-12-03

Builds : réponse à une question sur les méthodes plus simples et plus sûres qu'un modèle de langage pour l'Assistant. Aucun code modifié.

**Justification** : Builds seul : explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Y'a d'autres trucs que XGBoost, qui soient plus cons mais infiniment plus précis qu'un modèle de langage? » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.338 — 2026-12-03

Builds : proposition d'architecture pour l'Assistant (règles, classement des demandes, réponses écrites, modèle de texte sollicité sous contrôle). Aucun code modifié.

**Justification** : Builds seul : conception et avis, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Que peut-on faire? On pourrait contraindre l'Assistant avec des XGBoost, des règles algorithmiques…, et ne solliciter le LLM que sous règles strictes. » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.337 — 2026-12-03

Builds : échange sur l'objectif « un assistant qui marche partout, portables et cartes d'il y a dix ans compris » (conception par paliers). Aucun code modifié.

**Justification** : Builds seul : avis et proposition, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « ce serait bien de pouvoir dire "j'ai un logiciel qui marche partout…" ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.336 — 2026-12-03

Builds : réponse à une question sur la pertinence d'un assistant sur une carte de 4 Go et sur les cartes capables de faire tourner un modèle de 8 à 10 milliards de paramètres. Aucun code modifié.

**Justification** : Builds seul : avis et explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Est-ce vraiment une bonne idée sur une si petite carte ? Sur quelles cartes pourrait-on faire tourner le 8/9/10B ? » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.335 — 2026-12-03

Builds : réponse à une question sur le respect des consignes par le modèle de l'Assistant (causes, moyens de le garantir, intérêt d'un réglage fin). Aucun code modifié.

**Justification** : Builds seul : explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Pourquoi le modèle ne suit pas toujours ses consignes? Que faire pour que ce soit toujours le cas? Le finetuner? » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.2.334 — 2026-12-03

Assistant vocal : aux questions sur son identité (« Qui êtes-vous ? », « Comment tu t'appelles ? », « Présente-toi », « À qui est-ce que je parle ? »…), il répond « Je suis Assistant. » au lieu d'improviser une présentation avec des fonctions inventées. Réponse fixe sans passer par le modèle (`research/assistant/fixed_replies.py`) ; la consigne du modèle porte aussi le nom, pour les tournures non reconnues (suivie imparfaitement). Tests `tests/test_fixed_replies.py` ; 51 tests Python réussis.

**Justification** : Correctif : corrige une réponse fausse ; aucune fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : « Pourquoi répond-il ceci? Il devrait simplement répondre "Je suis Assistant." » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.1.333 — 2026-12-03

Assistant vocal : « design » et « designs » sont lus « dizaïne » (`research/assistant/pronunciations.json`, groupe `vocabulaire_trancheur`). Le texte affiché ne change pas.

**Justification** : Correctif : corrige la prononciation d'un mot par la voix ; aucune fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : « Ajouter "design(s) - dizaïne" au dictionnaire de prononciations. » `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.11.0.332 — 2026-12-03

Builds : relance d'Apex en mode développement (`low_gpu_pwr=0`) et réparation d'un recul du numéro : `…14.10.4.331`, calculé d'après le seul `package.json`, avait été écrit dans `apex/VERSION` par-dessus `…14.11.0.329` (lissage non planaire, Add-ins). Reprise du plus élevé (`apex/integration/RULES.md` §9.1). Aucun code modifié.

**Justification** : Builds seul : relance et correction d'écriture du numéro, aucun défaut du logiciel corrigé ni rien d'ajouté ; Add-ins 11 n'est pas une montée, c'est le niveau déjà atteint. Demande : « encore » (relancer Apex). Vérifié : le serveur Vite répond (200) et les processus Electron tournent.

## alpha-0.2.3.1.14.10.4.331 — 2026-12-03

Builds : relance d'Apex en mode développement (`low_gpu_pwr=0`). Aucun code modifié.

**Justification** : Builds seul : ce message ne demande qu'un lancement ; Correctif et au-dessus non levés (rien de corrigé ni ajouté). Demande : « encore » (relancer Apex). Vérifié : le serveur Vite répond (200) et les processus Electron tournent.

## alpha-0.2.3.1.14.10.4.330 — 2026-12-03

Assistant vocal : correction de la latence et cache du modèle de texte en 8 bits.
- Boucle d'écoute (`research/assistant/stt_engine.py`) : une transcription provisoire plus longue que la cadence de 0,6 s en relançait une à chaque bloc de 30 ms (texte final en retard de plus d'une minute, carte chargée). La cadence se compte désormais depuis la fin de la transcription, et aucun provisoire n'est lancé tant que l'audio est en retard. Test `tests/test_stt_engine.py`, en échec avant la correction.
- Cache K/V de llama-server en 8 bits (`llm.KV_ARGS`) : 896 -> 476 Mio à 8 192 jetons. Le choix de la fenêtre compte toujours le cache en 16 bits : l'économie reste libre pour Apex.
- Vérifié : 48 tests Python, essai de bout en bout 18/18 ; en temps réel sur la GTX 1050 Ti, texte final 1,2 à 1,7 s après la fin de la parole au calme, 1,7 à 2,4 s pendant que le modèle rédige ; démarrage sur le processeur correct. Pas encore essayé au micro avec Apex ouvert.

**Justification** : Correctif : un défaut corrigé (latence) et un réglage interne de mémoire, aucune fonction ni commande nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : « faire ça » (appliquer la correction de la boucle d'écoute et le passage en 8 bits). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.10.3.329 — 2026-12-02

Pendant le tranchage, la barre de pilules des catégories (Qualité, Solidité, Vitesse…) est maintenant floutée et non cliquable, comme le menu de réglages : `SlicingLockOverlay` (variante `silent`, sans message) posé sur `.categoriesToolbar`.

**Justification** : Correctif : le verrouillage pendant le tranchage oubliait la barre de pilules ; aucune nouvelle fonction, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : la pilule devrait être floutée pendant le tranchage. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.10.2.328 — 2026-12-02

Builds : réponse à une question sur la pilule de catégorie (« Qualité ») restée surlignée en orange pendant le tranchage. Constat : le voile `SlicingLockOverlay` ne couvre que le menu détaillé (`CategoriesSidebar.module.scss`, règle `:has([data-slicing-lock])`) ; la barre de pilules reste nette, surlignée et cliquable. Aucun code modifié.

**Justification** : Builds seul : lecture et explication, rien de corrigé ni ajouté, donc ni Correctif ni au-dessus. Demande : « Pendant le tranchage la pilule devrait être surlignée ? ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.10.2.327 — 2026-12-02

Builds : relance d'Apex en mode développement (`low_gpu_pwr=0`). Aucun code modifié.

**Justification** : Builds seul : ce message ne demande qu'un lancement ; Correctif et au-dessus non levés (rien de corrigé ni ajouté). Demande : « encore » (relancer Apex). Vérifié : le serveur Vite répond (200) et les processus Electron tournent.

## alpha-0.2.3.1.14.10.2.326 — 2026-12-02

Comparaison du cache du modèle de texte (16 bits / 8 bits à 8 192 jetons, 16 bits à 4 096) et batterie de questions ; banc `research/assistant/experiments/bench_kv.py` (+ `bench_kv_audio.py`, résultats `bench_kv_gpu.json`). Aucun code de l'application modifié.
- Même note aux questions en 16 et 8 bits (70/96 ; 61/84 à 4 096, même taux sur les questions communes) ; cache 896 → 476 Mio ; vitesses et transcription équivalentes.
- Défaut trouvé et reproduit dans la boucle d'écoute (`stt_engine.Engine._feed`), non corrigé : dès qu'une transcription provisoire dure plus de 0,6 s, chaque bloc de 30 ms en relance une ; 3 s de parole avec des transcriptions de 0,65 s donnent le texte final après 69,8 s (1,0 s à 0,47 s).

**Justification** : Builds seul : mesures et outil de banc d'essai hors application ; aucun changement de comportement. Demande : comparer les réglages du cache et passer une batterie de tests. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.10.2.325 — 2026-12-02

Animation de l'étape 5 (« Calcul du champ de couches ») refaite : l'arbre de rubans (géométrie ajoutée, flèches orientées à l'envers : pointe vers le parent) est remplacé par un shader de surface, sans aucun objet 3D pour les flèches.
- **Interface** : `viewport/viewportHeatField.ts` remplace, le temps de l'aperçu, les modèles par une copie de leur surface (positions en scène) portant `heatFieldShaders.ts` : flèches dessinées dans le fragment shader, qui coulent sur la surface dans le sens de la diffusion de la chaleur (gradient du champ projeté sur la surface) ; couleur = ordre d'impression avec la rampe de la coloration « Ordonnancement » du G-code (bleu foncé → cyan → jaune → rouge) ; la chaleur gagne le modèle dans cet ordre en 7 s (liseré clair au front, gris avant) ; point de départ = tache et ondes sur la surface. Les modèles ne s'effacent qu'une fois le shader compilé.
- `utils/heatFieldSurface.ts` (testé) : ordre et gradient interpolés à chaque sommet depuis l'échantillon du moteur, grille dense en tableaux typés (Benchy de l'utilisateur, 677 118 sommets : 1,4 s ; première version 77 s). Rendu vérifié hors application sur ce Benchy et son champ réel (WebGL, shader réel). Supprimés : `viewportHeatTree.ts`, `heatTreeShaders.ts`, `heatTreeGeometry(.test).ts`. Moteur inchangé.

**Justification** : Correctif : l'animation demandée au message précédent ne respectait pas la demande (flèches en géométrie, orientées à l'envers) ; corrigée, avec la couleur par ordre d'impression demandée en plus, sans nouvelle fonction, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : flèches dans le mauvais sens, couleur par ordre d'impression comme « Ordonnancement », flèches en shader et non en objets 3D.

## alpha-0.2.3.1.14.10.1.324 — 2026-12-02

Question sur la compression du cache du modèle de texte (effets sur la vitesse et la qualité) : explication, aucun code modifié.

**Justification** : Builds seul : question, aucun changement. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.10.1.323 — 2026-12-02

Diagnostic de la latence de l'Assistant (aucun code modifié) : mémoire vidéo de la GTX 1050 Ti saturée (3 761 Mio sur 4 096), le cache du modèle de texte ayant doublé avec la fenêtre de 8 192 jetons (448 → 896 Mio).

**Justification** : Builds seul : question et mesures, aucun changement. Demande : pourquoi l'Assistant a une grande latence, notamment à la reconnaissance vocale. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.10.1.322 — 2026-12-02

Builds : relance d'Apex en mode développement (`low_gpu_pwr=0`). Aucun code modifié.

**Justification** : Builds seul : ce message ne demande qu'un lancement ; Correctif et au-dessus non levés (rien de corrigé ni ajouté). Demande : « encore » (relancer Apex). Vérifié : le serveur Vite répond (200) et les processus Electron tournent.

## alpha-0.2.3.1.14.10.1.321 — 2026-12-02

Interrupteur de perspective en haut à droite de nouveau cliquable : sa rangée (`AxisSidebar`) laisse passer la souris (`pointer-events: none`) et lui ne la reprenait pas (classe `perspectiveSwitch`). Le changement de `useGlassReaction` fait en alpha-0.2.3.1.12.2.11.276, qui visait une mauvaise cause, est retiré.

**Justification** : Correctif : corrige un défaut signalé, pas de fonction nouvelle ; Builds incrémenté. Demande : l'interrupteur n'était toujours pas cliquable et le curseur ne passait pas en main. Non vérifié à l'écran.

## alpha-0.2.3.1.14.10.0.320 — 2026-12-02

L'animation de la partition (régions colorées et flèches en volume) est remplacée par celle de l'étape 5, « Calcul du champ de couches » : le point de départ de la chaleur et l'arbre de sa diffusion dans le modèle.
- **Moteur** (modification mineure) : `core/preview.py` publie, une fois le champ résolu, un échantillon par tétraèdre (centre, valeur, gradient ; 20 000 au plus) et le point de départ (centre des nœuds à champ minimal, le contact avec le plateau) ; ligne `field` de `slice_cli.py`, fichier supprimé en fin de tranchage. `publish_regions` et la ligne `regions` retirés. Tests : `test_preview.py`, `test_slice_cli.py`.
- **Electron** : `forwardField` (fichier lu dans le dossier du tranchage seulement, taille multiple de 28 octets).
- **Interface** : `utils/heatTreeGeometry.ts` (testé) réduit l'échantillon à environ 2 500 nœuds sur une grille, puis rattache chaque nœud, par potentiel croissant, au voisin le plus en amont du gradient : un arbre unique enraciné au départ. `viewport/viewportHeatTree.ts` + `heatTreeShaders.ts` : branches en rubans plats de largeur constante à l'écran, chevrons qui défilent du parent vers l'enfant, pousse de l'arbre en 7 s depuis le départ, couleur chaude qui fonce avec la distance ; départ = disque lumineux avec ondes. Dessiné par-dessus les modèles (on voit l'intérieur), après le premier cycle des tétraèdres. Shaders compilés sous WebGL1 et WebGL2 ; arbre vérifié sur le champ réel du modèle de l'utilisateur (2 423 nœuds, 63 ms). Supprimés : `viewportRegionPreview.ts`, `regionPreviewShaders.ts`, `regionPreviewGeometry(.test).ts`.

**Justification** : Add-ins : une animation remplace une autre sur le mécanisme d'aperçu existant, pas de nouvelle fonction du tranchage, donc ni Mineur ni au-dessus ; Correctif remis à 0 ; Builds incrémenté (fin de message). Demande : démarrer l'animation après l'étape 5, afficher un point de départ et faire sillonner des flèches en arborescence selon la diffusion de chaleur, flèches en shader plutôt qu'en volume.

## alpha-0.2.3.1.14.9.2.319 — 2026-12-02

Builds : réponse à une question, sans changement de code. La couleur d'accent de l'interface est l'orange ambre `#f59e0b` (`$amber` dans `src/styles/_apex-ui.scss`, `--apex-highlight` en CSS, ADR 0006).

**Justification** : Builds seul, car il s'agit d'une question et rien n'a été corrigé ni ajouté. Correctif et les niveaux au-dessus ne sont donc pas levés. Demande : « couleur d'accent de l'interface ? ». `apex/VERSION` et `VERSIONS.md` ne sont pas mis à jour, car le dépôt `apex` est absent de cet espace de travail.

## alpha-0.2.3.1.14.9.2.318 — 2026-12-02

Panneau d'informations du G-code : le format d'un fichier cartésien à orientation d'outil (mots B/C) s'affiche « 5 axes » au lieu de « 3 axes + orientation d'outil (B/C) » (`GCodeInfoPanel.tsx`).

**Justification** : Correctif : retouche d'un libellé existant, aucune fonction nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : « Le format devrait juste être nommé "5 axes" tout simplement ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.9.1.317 — 2026-12-02

Builds : relance d'Apex en mode développement (`low_gpu_pwr=0`). Aucun code modifié.

**Justification** : Builds seul : ce message ne demande qu'un lancement ; Correctif et au-dessus non levés (rien de corrigé ni ajouté). Demande : « encore » (relancer Apex). Vérifié : le serveur Vite répond (200) et les processus Electron tournent.

## alpha-0.2.3.1.14.9.1.316 — 2026-12-02

- **Partition qui ne remplaçait pas les tétraèdres** : pas de défaut du code. L'Electron de test tournait depuis 18 h 02, avant l'ajout (18 h 20) de la transmission de la partition dans le processus principal (`engine-runner.cjs`), qui ne se recharge pas à chaud : la ligne `regions` du moteur n'atteignait pas l'interface. Vérifié : le moteur l'émet (requête réelle de l'utilisateur, 225 143 faces, 155 régions, 6 s) et `buildRegionPreview` la traite sans valeur invalide. Il faut relancer Electron.
- **Tétraèdres sans fondu** : pendant la coupe (X) et le retour (Z), chaque tétraèdre disparaît ou réapparaît d'un coup, un par un, au milieu de son ancien créneau (mêmes durées). Tramage supprimé (`tetPreviewShaders.ts`, compilé sous WebGL1 et WebGL2).

**Justification** : Correctif : retouche d'une animation existante à la demande de l'utilisateur (fondu retiré), sans fonction nouvelle, donc ni Add-ins ni au-dessus ; Builds incrémenté (fin de message). Demande : « à la fin de la première séquence le modèle reste tétraédrique » et « les tétraèdres n'apparaissent ou disparaissent pas en fondu mais d'un coup, par tétraèdre ».

## alpha-0.2.3.1.14.9.0.315 — 2026-12-02

Survol du maillage tétraédrique animé pendant le tranchage (Element Ardor) : l'infobulle s'appelait « apexTetPreview » (nom interne du maillage) avec les lignes d'un modèle (Type, Texture, Triangles).
- **Infobulle** : titre « Maillage tétraédrique », lignes Type « Maillage tétraédrique » et Tétraèdres (nombre réel, pas l'échantillon animé) (`ModelHoverTooltip.tsx`, `viewport/viewportPointer.ts`).
- **Bandeau du bas** : « Toile de tétraèdre générée en N s par le mailleur-tétraédraliseur Aelox Hardware TetraNet. » (`utils/tetPreviewHover.ts`, testé). Le mailleur est celui qui a réellement servi : « TetGen » quand le moteur a employé TetGen (son défaut), jamais TetraNet à tort ; sans durée connue, la durée est omise. Le texte s'efface si le maillage disparaît sous un pointeur immobile.
- **Moteur** (modification mineure) : la ligne `tet_mesh` porte `seconds` (durée mesurée de la tétraédralisation, depuis le début de l'étape ; depuis le début de l'import quand le moteur n'a pas basculé d'étape) et `mesher` ; les fichiers d'aperçu sont supprimés en fin de tranchage (`test_slice_end_to_end` échouait depuis leur ajout : ils restaient à côté du G-code), test étendu.

**Justification** : Add-ins : petit ajout d'interface (textes de survol) avec une petite correction moteur, pas de fonction nouvelle du tranchage, donc ni Mineur ni au-dessus ; Correctif remis à 0 (niveau à droite d'Add-ins) ; Builds incrémenté (fin de message). Demande : l'infobulle du maillage tétraédrique doit être « Maillage tétraédrique » et le bandeau du bas « Toile de tétraèdre générée en [temps en s] par le mailleur-tétraédraliseur Aelox Hardware TetraNet. ».

## alpha-0.2.3.1.14.8.0.314 — 2026-12-02

Animation de l'étape « segmentation » (Element Ardor) : partition du modèle en régions colorées et une flèche par région dans sa direction d'impression souhaitée.
- **Moteur** (modification mineure) : `core/preview.py` publie, après la segmentation, la surface, la région de chaque face et, par région, la direction d'impression (`target_direction`), le centre (barycentre des faces pondéré par l'aire), la taille et la profondeur d'impression depuis le plateau ; `slice_cli.py` écrit `apercu_regions.bin` (float32 puis int32) et émet `{type: 'regions', path, faces, regions}`. Une ligne ajoutée dans `main._analysis_stages`. Calcul et G-code inchangés ; 2 tests de plus dans `tests/test_preview.py` (6). Vérifié par un vrai `main.py slice` (l_shape_overhang : 24 faces, 1 région).
- **Electron** : `engine-runner.cjs` lit le fichier (dans le dossier du tranchage, taille = faces x 40 octets) et le transmet.
- **Interface** : `apex-slice-regions-preview` ; `viewport/viewportRegionPreview.ts` prend la suite de l'animation des tétraèdres une fois son premier cycle joué (32 s ; tout de suite s'il n'y en a pas) : surface grise dont les régions prennent leur couleur une à une, dans l'ordre de leur profondeur depuis le plateau (sur 4 s, 0,6 s chacune), et la flèche de chaque région pousse en même temps (dessinée par-dessus la surface). Fin du tranchage : tout disparaît, modèles réaffichés. Géométrie pure `utils/regionPreviewGeometry.ts` (couleurs, rangs, flèches, repère), shaders `viewport/regionPreviewShaders.ts`, testés ; shaders compilés en WebGL1 et WebGL2 (Electron).

**Justification** : Add-ins : une animation de plus sur le mécanisme d'aperçu déjà en place (version Mineur de l'animation des tétraèdres), pas un nouvel ensemble de fonctions ; Correctif remis à 0 ; Builds incrémenté. Demande : pour l'étape 4, un partitionnement du modèle et des flèches indiquant la direction d'impression souhaitée de chaque partition. Vérifié : type-check, qualité, 401 tests de l'interface, 6 tests moteur, émission réelle. Non vérifié : le rendu dans l'application, un modèle à plusieurs régions. Limite : si le tranchage finit avant la fin du premier cycle des tétraèdres (32 s), la partition n'est pas montrée.

## alpha-0.2.3.1.14.7.0.313 — 2026-12-02

Add-ins : chaque rond d'étape de la fenêtre de tranchage affiche, au survol, le nom de l'étape et son état dans la barre du bas (« Parois et remplissage : En cours. »). États : « Complétée », « En cours », « Prochaine dans la liste » (la première étape à venir juste après celle en cours), « À venir », et « En erreur » pour l'étape où le tranchage a échoué (libellé non fourni par l'utilisateur, à confirmer). Logique pure `stepMarkTooltip` dans `utils/sliceProgressView.ts` (2 tests), `data-apex-tooltip` sur chaque rond (barre du bas seule, pas de bulle). `SlicingProgressPanel.tsx`, `sliceProgressView.ts` et son test passés à Prettier.

**Justification** : Add-ins : petit ajout d'interface (texte de survol), pas de correction ; Mineur et au-dessus non levés (aucune fonction nouvelle du tranchage) ; Correctif remis à 0 ; Builds incrémenté. Demande : nom de l'étape et « En cours / Complétée / À venir / Prochaine dans la liste » dans l'infobulle du bas pour chaque petit rond. Vérifié : vitest (7 tests du fichier), tsc, eslint, check-limits et check-quality sans violation sur les fichiers touchés (les régressions restantes du gate, `useThumbnailOrbit`, `Index.tsx`, formatage de `projectSave`…, viennent d'autres travaux). Non vérifié : survol en direct dans Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.6.0.312 — 2026-12-02

Aucun changement du code : description du rôle de chacune des 12 étapes d'Element Ardor (d'après `main.py steps` et les en-têtes des fichiers `element_ardor/step*.py`) et des familles de graphiques que leurs données permettent, en préparation d'animations pour les autres étapes.

**Justification** : Builds seul : lecture et explication, aucune modification ; niveaux supérieurs non levés. Demande : décrire chaque étape (coche verte) et les types de graphes qu'on peut en tirer, sans idée d'animation.

## alpha-0.2.3.1.14.6.0.311 — 2026-12-02

Builds : relance d'Apex en mode développement (`low_gpu_pwr=0`). Aucun code modifié.

**Justification** : Builds seul : ce message ne demande qu'un lancement ; Correctif et au-dessus non levés (rien de corrigé ni ajouté). Demande : « encor » (relancer Apex). Vérifié : le serveur Vite répond (200) et les processus Electron tournent.

## alpha-0.2.3.1.14.6.0.310 — 2026-12-02

Builds : commit et envoi sur GitHub de tout le travail de l'interface resté non commité (versions `…284` à `…309` de ce journal : Assistant, projets, progression du tranchage, aperçu des tétraèdres, boîte « Enregistrer sous » native, etc.), fait par la session du moteur à la demande de l'utilisateur.

**Justification** : Builds seul, car ce message n'écrit ni ne corrige rien : le contenu était déjà écrit et versionné par les sessions de l'interface. Pas plus haut : aucun correctif, réglage ni fonction nouveaux. Demande : « Check les commits et push tout dans repos respectifs, interface et moteur ». Connu : `orcaRotateGizmo.test.ts` échoue (1 test sur 518, travail en cours du gizmo de rotation).

## alpha-0.2.3.1.14.6.0.309 — 2026-12-02

Add-ins : la grande sphère de l'Assistant accélère et s'arrête progressivement quand on développe ou réduit la boîte, et change de couleur (orange ↔ blanc) en douceur.
- `RampedOrb` remplace `Orb` pour les états de la bibliothèque : le temps de la sphère s'écoule à une vitesse qui rejoint sa cible (pleine vitesse / arrêt) en 220 ms caractéristiques (`utils/orbClock.ts`, intégrale exacte, indépendante de la cadence, 5 tests). La bibliothèque ne sait que « marche / pause » et remonte la sphère à son image de départ si on change sa vitesse : on la monte donc avec un `requestAnimationFrame` capturé (le temps de l'appel seulement) et on lui rejoue ses images avec l'horloge ralentie ; une fois arrêtée, plus aucun redessin.
- Couleur : transition de 0,45 s (courbe de Bézier) entre orange et blanc, sur la sphère du coin.
- Coins entre les cases de la colonne latérale : rayon 8 → 4 px, le bouton de case peint lui-même ses coins (version précédente).

**Justification** : Add-ins : un comportement d'animation nouveau (rampe de vitesse) plus qu'un simple réglage ; Mineur non levé (pas de nouvelle fonction du service) ; Correctif remis à 0 ; Builds incrémenté. Demande : la sphère accélère/s'arrête progressivement à l'ouverture/fermeture, « même chose pour la couleur ». Vérifié : calcul de l'horloge par exécution directe (30 et 60 images/s donnent le même temps ; freinage 0,93 à la première image puis arrêt complet), type-check, capture du banc (sphère affichée). Non vérifié : la rampe en direct à l'écran, Electron ; vitest a cessé de démarrer en fin de session (paquets `@vitest/*` manquants dans `node_modules`, cause extérieure), les tests d'`OrbClock` n'ont donc pas été lancés sous vitest. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.7.308 — 2026-12-02

Correctif : la grande sphère de l'Assistant devient blanche quand l'écoute est interrompue ou quand l'Assistant n'est pas en ligne (arrêté, en chargement, en erreur) ; orange sinon (`assistantListening`, 2 tests).

**Justification** : Correctif : retouche de couleur selon l'état demandée, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « la sphère devient blanche si l'écoute est désactivée ou si l'assistant n'est pas en ligne ». Interprétation : « pas en ligne » = phase autre que prête (arrêté, chargement, erreur). Les coins de cette même version (rayon ÷ 2) sont versionnés dans l'entrée précédente. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.6.307 — 2026-12-02

Correctif : coins entre les cases de la colonne latérale de l'Assistant, rayon divisé par deux (8 px → 4 px) pour qu'elles paraissent liées ; le bouton de case (`ApexButton` variante `pane`) peint lui-même ses coins (`border-radius: inherit`) au lieu d'être rogné par la case, pour des bords lissés.

**Justification** : Correctif : retouche d'aspect demandée, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : coins plus liés, rayon ÷ 2, anti-alias. Le lissage n'a pas d'interrupteur en CSS : le rognage par `overflow` est remplacé par un arrondi propre au bouton. Vérifié par capture agrandie du banc. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.5.306 — 2026-12-02

Correctif : la grande sphère de l'Assistant est orange dans tous ses états (chargement, écoute, réflexion, outils, voix), plus seulement quand il parle ; le micro en panne garde son dessin d'alerte.

**Justification** : Correctif : retouche de couleur demandée, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « la grande aussi ». Non vérifié par capture. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.4.305 — 2026-12-02

Correctif : la miniature de la sphère de l'Assistant dans la conversation est orange tout le temps (et non seulement pendant que sa voix est active) ; la sphère audio du coin reste orange quand il parle.

**Justification** : Correctif : retouche de couleur demandée, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « Oranges tout le temps, en fait ». Non vérifié par capture (changement d'une couleur). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.3.304 — 2026-12-02

Correctif : couleurs des icônes de la conversation inversées (utilisateur blanche) ; les sphères de l'Assistant sont orange tant que sa voix est active (miniature du point de sa réponse, et sphère du coin), blanches au repos.

**Justification** : Correctif : retouche de couleur demandée, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : inverser les couleurs user/Assistant, sphères orange lorsqu'elles sont actives. Interprétation : « inverser » = utilisateur blanc, Assistant orange ; « actives » = pendant que sa voix est active, la miniature étant blanche au repos. Vérifié : type-check, capture du banc (état au repos ; l'état actif n'a pas été capturé). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.2.303 — 2026-12-02

Correctif : le curseur « _ » de l'Assistant clignote deux fois plus vite (période 1,1 s → 0,55 s, soit environ 1,8 Hz).

**Justification** : Correctif : réglage d'un élément existant, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : multiplier par 2 la fréquence de clignotement. Reste sous les 3 flashs par seconde de WCAG 2.3.1 (règle photosensibilité du projet). Non vérifié à l'écran. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.1.302 — 2026-12-02

Correctif : les icônes de la conversation de l'Assistant ne sont plus dans de petits ronds : l'icône seule (utilisateur 16 px orange, sphère de l'Assistant 18 px blanche) sur le fil, avec une ombre portée suivant son dessin.

**Justification** : Correctif : retouche d'aspect demandée, aucune fonction nouvelle ; Add-ins et au-dessus non levés ; Builds incrémenté. Demande : « Ne pas mettre les icônes dans de petits ronds ». Vérifié : capture du banc, type-check. Non vérifié dans Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.5.0.301 — 2026-12-02

Add-ins : confirmation avant d'annuler les modifications de la fiche filament.
- « Annuler » en édition : sans modification, l'édition se ferme comme avant ; avec des modifications, une boîte demande « Souhaitez-vous vraiment annuler toutes vos modifications ? » (Non / Oui ; Échap = Non, Entrée = Oui).
- Nouveau `ams/DiscardChangesDialog.tsx`, même rendu que les autres confirmations (`ApexDialogBackdrop` + cartes de `SliceModal`). Les touches sont prises en phase de capture et arrêtées, pour qu'Échap ne ferme pas aussi la fiche.

**Justification** : Add-ins : un petit élément ajouté (boîte de confirmation) ; Mineur non levé (pas de nouvelle fonction du service) ; Correctif remis à 0 (pas de bug corrigé) ; Builds incrémenté. Demande : demander confirmation en cliquant sur « Annuler » si des modifications ont été faites. Vérifié : type-check (aucune nouvelle erreur ; les erreurs `Variants` de framer-motion lignes 42/45 existaient déjà), `check-limits` (pas de régression dans les fichiers touchés). Non vérifié : rendu et clavier dans l'application. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.4.0.300 — 2026-12-02

Add-ins : boutons « Aspect » de la fiche filament sans contour, avec ombre portée et effet d'avancée.
- `.choice` / `.choiceActive` (`AmsOverlays.module.scss`) : contour supprimé, ombre portée du standard (`ui.$element-shadow`).
- Survol et option choisie : le bouton avance vers l'utilisateur (`translateY(-1px) scale(1.06)`, ombre plus longue), transition 0,15 s, coupée si `prefers-reduced-motion`.

**Justification** : Add-ins : retouche visuelle d'un petit élément ; Mineur non levé (aucune nouvelle fonction) ; Correctif remis à 0 (pas de bug corrigé) ; Builds incrémenté. Demande : supprimer les contours des boutons d'aspect, leur ajouter des ombres portées, et faire avancer vers l'utilisateur le bouton survolé et l'option sélectionnée. Vérifié : compilation Sass. Non vérifié : rendu dans l'application. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.3.0.299 — 2026-12-02

Add-ins : micro barré animé, « Saisie interrompue », points de la conversation (user orange, Assistant = sa sphère en miniature) ; un clic ne cache plus le texte du bandeau du bas.
- `CustomTooltip` : un clic cache la bulle de souris mais plus le texte du bandeau du bas ; si le texte de l'élément change à cause du clic, le bandeau suit ; si l'élément disparaît sous la souris, il est effacé. Vaut pour toute l'application.
- Micro : un trait diagonal se dessine (0,32 s, courbe de Bézier) sur l'icône quand l'écoute est interrompue, et se retire à la reprise ; texte du bandeau « Écoute interrompue. Cliquer pour continuer. ».
- Bulle d'attente : « Saisie interrompue », sans curseur, quand l'écoute est interrompue (`awaitingUser` reste vrai en pause) ; plus de bulle quand le contexte est plein.
- Points : icône de l'utilisateur orange, celle de l'Assistant blanche = miniature de sa sphère (`AudioOrb`, nouvelle option `still`), animée tant que sa réponse est dite, figée ensuite. Points de 18 px.

**Justification** : Add-ins : nouveaux éléments (animation du micro, miniature de la sphère, bulle d'arrêt) et retouches ; Mineur non levé (pas de nouvelle fonction du service) ; Correctif remis à 0 (le comportement du bandeau est corrigé dans ce lot) ; Builds incrémenté. Demande : le bandeau ne disparaît plus au clic, micro barré avec animation fluide, textes « Écoute interrompue… » et « Saisie interrompue », icônes blanche (Assistant)/orange (user), Assistant = sphère miniature statique à l'arrêt. Vérifié : 76 tests de l'Assistant, type-check, captures du banc. Non vérifié : le bandeau du bas au clic dans l'application réelle (pas de test de ce composant), la transition en direct du micro, Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.2.0.298 — 2026-12-02

Add-ins : paroles de l'utilisateur dans la police du titre de l'IA, et bulle d'attente « Parlez à l'Assistant... ».
- Paroles de l'utilisateur : 14,5 px, graisse 650, en blanc (comme le texte parlé de l'IA, mais blanc) ; graisse 400 tant qu'il parle encore.
- Quand l'IA a fini de répondre et de parler (et que l'écoute est active, le contexte non plein), une bulle utilisateur apparaît en bas du fil avec « Parlez à l'Assistant... » en italique (l'ancien style des paroles utilisateur) suivi du curseur « _ » clignotant (`awaitingUser`, 3 tests ; texte `ASSISTANT_PROMPT_TEXT`).

**Justification** : Add-ins : un nouvel élément d'interface (la bulle d'attente) et un changement de style ; Mineur non levé (pas de nouvelle fonction du service) ; Correctif remis à 0 ; Builds incrémenté. Demande : paroles utilisateur dans la police de l'IA en blanc, poids moins élevé en cours de saisie, bulle d'attente avec curseur et « Parlez à l'Assistant... » en italique. Vérifié : 76 tests, type-check, captures du banc. Non vérifié : la bulle d'attente après une vraie réponse dans Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.1.0.297 — 2026-12-02

Add-ins : points de la conversation de l'Assistant refaits sur le modèle de la boîte de tranchage, barres du micro plus sensibles.
- Points : plus de contour ni de halo ; ombre portée du standard (`$element-shadow`) ; trait coupé à 4 px de chaque point (un segment par entrée, plus de trait continu derrière les points).
- Masquage : la zone de défilement rognait les points (et leur ombre) ; elle a maintenant une marge de 8 px à gauche et en haut.
- Barres du micro : voix « forte » à 0,045 au lieu de 0,12, silence à 0,004 au lieu de 0,008, gain 1,6 au lieu de 1,25 : une voix douce (0,02) dépasse la moitié de la hauteur.

**Justification** : Add-ins : ombres, espacement et sensibilité = retouches d'éléments existants regroupées, avec un défaut corrigé (masquage) ; Correctif seul sous-estimerait le lot ; Mineur non levé (pas de fonction nouvelle) ; Correctif remis à 0 ; Builds incrémenté. Demande : contours/glows retirés, ombres, fil espacé, masquage corrigé, barres plus sensibles. Vérifié : 73 tests de l'Assistant, type-check, capture du banc. Non vérifié : la sensibilité sur un vrai micro (seuils à régler à l'oreille/à l'œil), Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.0.3.296 — 2026-12-02

Correctif : l'Assistant ne recouvre plus la boîte de tranchage, et l'infobulle de la jauge fonctionne avec un service ancien.
- La boîte de tranchage annonce son bas à l'écran (`apex-slicing-box`, bus typé) ; l'Assistant réduit sa hauteur pour rester sous elle (12 px d'écart), jamais sous la hauteur du cercle, avec la même courbe de Bézier que son ouverture (`utils/assistantLayout.ts`, 6 tests). Banc d'essai : `?box=<px>` simule la boîte.
- Infobulle de la jauge : un service lancé avant 2026-12-02 00:13 n'annonce pas la fenêtre (`window`), la phrase « carte peu puissante » n'apparaissait donc pas ; la fenêtre est maintenant déduite de la capacité quand elle n'est pas annoncée (`contextWindow`, 2 tests). Le service doit aussi être relancé pour mesurer la vraie fenêtre (8 192).
- `package.json` avait reçu un BOM (écriture extérieure à cette session) qui faisait échouer le banc d'essai (PostCSS) : retiré.

**Justification** : Correctif : défauts (recouvrement de la boîte, infobulle sans effet), aucune fonction nouvelle ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : limiter la hauteur de l'Assistant avec une courbe de Bézier quand la boîte de tranchage apparaît ; « l'infobulle ne marche pas ». Vérifié : 73 tests de l'Assistant, type-check, capture du banc (pilule réduite avec `?box=180`). Non vérifié : avec la vraie boîte de tranchage dans Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.0.2.295 — 2026-12-02

Correctif : dans le panneau de progression du tranchage, un léger espace sépare maintenant les traits de liaison des ronds d'étapes, comme sur la maquette.
- `SlicingProgressPanel.module.scss` : `.link` reçoit `margin: 0 3px` (`.linkFirst` sans marge gauche).

**Justification** : Correctif : écart visuel avec la maquette, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : laisser un léger espace entre le trait de progression et les ronds.

## alpha-0.2.3.1.14.0.1.294 — 2026-12-02

Correctif : infobulle de la jauge de contexte fournie par l'utilisateur, avec une phrase en plus quand la carte graphique est peu puissante.
- Le message `context` du service porte maintenant `window` (fenêtre du modèle en jetons) ; l'interface la garde (`AssistantContext.window`) et `contextTip(window)` ajoute « Économisez votre contexte ! Votre carte graphique est peu puissante et votre contexte est limité. » quand la fenêtre est sous 16 384 jetons. Fenêtre inconnue (0) : rien d'ajouté. 3 tests.

**Justification** : Correctif : texte fourni et champ de protocole rétrocompatible qui le rend exact, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : le texte de l'infobulle de la jauge, avec la phrase conditionnelle sous 16 k jetons. Vérifié : 65 tests de l'Assistant, 45 tests Python, type-check. Non vérifié à l'écran ni dans Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.14.0.0.293 — 2026-12-02

Mineur : la fenêtre de l'Assistant passe de 4 096 à au moins 8 192 jetons, et monte jusqu'à 65 536 selon la puissance de la machine.
- Le service choisit au démarrage le plus grand palier (8 192, 16 384, 32 768, 65 536) dont le cache du modèle tient dans la mémoire vidéo libre (ou la moitié de la mémoire vive sans carte NVIDIA), modèle et marge déduits (`conversation_context.choose_window`, 4 tests). `context.total` en tient compte : la jauge reste juste.
- Mesuré sur la GTX 1050 Ti de cette machine : palier minimal 8 192 (capacité 6 919 jetons, modèle encore entièrement sur la carte, 18/18 à l'essai de bout en bout).

**Justification** : Mineur : nouvelle capacité du service (fenêtre adaptée à la machine) et changement de comportement du compteur, plus qu'un ajout (Add-ins) ; Moyen non levé (protocole inchangé) ; Correctif non levé (aucun bogue) ; Add-ins et Correctif remis à 0 ; Builds incrémenté. Demande : « monter à 8192, osciller entre 8192 et 65,736 tk selon la carte graphique ». Le plafond est lu 65 536 (2^16) : « 65,736 » n'est pas un palier possible, à confirmer. Non vérifié : un palier supérieur à 8 192 (cette machine n'en atteint pas), la qualité de Qwen3 1,7B au-delà de sa longueur d'entraînement (32 768), la durée de traitement d'un très long contexte. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.13.3.5.292 — 2026-12-02

Correctif : textes d'infobulle fournis par l'utilisateur pour la nouvelle conversation, la jauge de contexte et la pause de l'écoute (source unique `assistantTooltips.ts`) ; les titres restent des propositions à valider. Le texte de pause précise que l'Assistant n'entend pas la musique de l'ordinateur.

**Justification** : Correctif : textes remplacés, aucune fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : les trois infobulles de bas d'écran. Non vérifié à l'écran. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.13.3.4.291 — 2026-12-02

Correctif : ombre portée (`$element-shadow` du standard Apex) sur les trois cases de la colonne latérale de l'Assistant et sur le bouton de parole seul.

**Justification** : Correctif : retouche d'aspect d'un élément existant, aucune fonction nouvelle ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : « ajouter des ombres portées aux trois éléments, et aussi au bouton du micro seul ». Non vérifié par capture ni dans Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.13.3.3.290 — 2026-12-02

Zoom cinématique du début de tranchage : plus près (marge autour de la sphère englobante 1,6 → 1,3) et plus calme au milieu du mouvement (courbe de Bézier (0.65, 0, 0.35, 1) → (0.42, 0, 0.58, 1), durée 1,6 s → 2,6 s : vitesse maximale environ deux fois plus faible).

**Justification** : Correctif : réglage d'un mouvement existant, pas de fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : zoomer un peu plus et ne pas aller si vite au milieu de la courbe. Vérifié : tests du cadrage. Non vérifié : le mouvement à l'écran.

## alpha-0.2.3.1.13.3.2.289 — 2026-12-02

Animation du maillage tétraédrique : fondu rétabli et glissement retiré. Pendant la coupe le long de X (des X croissants vers les X décroissants), chaque tétraèdre s'efface sur place, un à un ; pendant le retour le long de Z, chacun réapparaît sur place, de bas en haut. Constante d'essai `TET_PREVIEW_FADE` supprimée.

**Justification** : Correctif : ajustement d'une animation existante conformément à la demande, pas de fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : remettre le fondu et enlever le glissement (apparition et disparition un par un). Vérifié : shaders compilés et liés en WebGL1 et WebGL2 (Electron), type-check, tests. Non vérifié : le rendu dans l'application.

## alpha-0.2.3.1.13.3.1.288 — 2026-12-02

Accueil : un clic sur un projet récent (ou « Ouvrir » du menu contextuel, ou « Importer un projet ») verrouille désormais tous les autres clics de ce type tant que l'ouverture n'est pas terminée ; avant, des clics répétés importaient le projet autant de fois sur le plateau. Verrou `utils/singleFlight.ts` (2 tests), unique et partagé dans `HomeProjects.tsx`.

**Justification** : Correctif : bug corrigé, aucune fonction nouvelle ; Add-ins non levé ; Builds incrémenté. Demande : verrouiller les clics sur les projets dès le premier. Vérifié : tests du verrou. Non vérifié : type-check/lint complets, comportement à l'écran.
## alpha-0.2.3.1.13.3.1.288 — 2026-12-02

Correctif : bouton de parole de l'Assistant en croissant, d'une seule pièce, dans la pilule.
- Le croissant reste à l'intérieur de la pilule (6 px du bord) et suit son arc (rayon 47,5 − 6 px) ; il dépassait.
- Chaque bouton de la colonne latérale EST sa case (nouvelle variante `pane` d'`ApexButton` : remplit sa case, découpée par elle) ; il y avait une case et un petit bouton dedans, deux pièces. Même chose pour « nouvelle conversation ».
- Plus de halo : actif = icône ambre seule (la variante `pane` retire le halo de l'état actif).
- Icône `microphone` redessinée selon la charte : capsule en facette pleine taillée comme les emblèmes Element, étrier en ruban à pans droits coupé net ; l'ancien dessin (capsule et étrier arrondis) était le pictogramme courant. Proposition à valider.
- Banc d'essai : scénario `?mock=ready` (prêt, avant la première phrase).

**Justification** : Correctif : défauts d'affichage signalés (débordement, deux pièces, halo, icône non conforme à la charte), aucune fonction nouvelle ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : « il dépasse et il est en deux parties, glow externe non demandé, icône basique non accordée avec la charte ». Vérifié : captures du banc (avant la conversation, en conversation), type-check et prettier. Non vérifié : les tests vitest ne tournent plus (paquets `@vitest/runner`, `expect`, `utils`, `snapshot` absents de `node_modules`, cause extérieure à ce changement) ; Electron. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.13.3.0.287 — 2026-12-01

Zoom cinématique au lancement du tranchage : dès que la découpe démarre (`apex-slicing-started`, donc après la confirmation quand la fenêtre « Lancer la découpe » s'est ouverte), la caméra cadre les modèles du plateau en 1,6 s sur une courbe de Bézier (0.65, 0, 0.35, 1) : cible au centre de leur boîte englobante, distance pour que la sphère englobante tienne dans le champ le plus étroit avec une marge de 1,6 (place pour l'éclaté des tétraèdres), vue de trois quarts (inclinaison 1,05 rad) et 0,35 rad de rotation autour du modèle. Bornes de distance de la caméra respectées, décalage de lentille remis à zéro. Cadrage pur dans `utils/sliceZoomFraming.ts` (4 tests), animation dans `viewport/viewportSliceZoom.ts`.

**Justification** : Add-ins : petit comportement ajouté (un mouvement de caméra), pas un ensemble de fonctions (Mineur non levé) ; Correctif remis à 0 ; Builds incrémenté. Demande : zoom automatique cinématique avec courbe de Bézier sur le modèle au début du tranchage, après la confirmation si elle s'affiche. Vérifié : type-check, qualité, tests. Non vérifié : le mouvement à l'écran.

## alpha-0.2.3.1.13.2.3.286 — 2026-12-01

Animation du maillage tétraédrique : la coupe le long de X part maintenant des X croissants vers les X décroissants, chaque tétraèdre glissant vers -X. Fondu coupé pour essai (`TET_PREVIEW_FADE = false` dans `viewport/tetPreviewShaders.ts`) : chaque tétraèdre glisse puis disparaît d'un coup à la fin de la coupe, et apparaît d'un coup au début du retour.

**Justification** : Correctif : ajustement du sens et du rendu d'une animation existante, pas de fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : l'autre sens de X, et désactiver le fondu pour voir. Vérifié : shaders compilés et liés en WebGL1 et WebGL2 (Electron), type-check, tests. Non vérifié : le rendu dans l'application.

## alpha-0.2.3.1.13.2.2.285 — 2026-12-01

Correctif : les cases de la colonne latérale de l'Assistant remplissent enfin toute la hauteur de la pilule. Cause : l'infobulle qui enveloppe chaque case était l'enfant de la colonne, la case ne s'étirait donc pas ; l'infobulle porte maintenant la répartition de la hauteur. Le bouton de parole seul (avant la conversation) est un croissant sur toute la hauteur.

**Justification** : Correctif : défaut d'affichage (corrige 261 et 284 qui n'avaient pas eu d'effet), aucune fonction nouvelle ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : le bouton doit avoir la forme du croissant dessiné en vert. Vérifié par capture du banc d'essai (conversation : trois cases pleine hauteur) ; le bouton seul n'a pas de scénario de banc et n'est pas vu à l'écran ; Electron non vérifié. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.13.2.1.284 — 2026-12-01

Correctif : le bouton de parole de l'Assistant est toujours dans la colonne latérale, seul en croissant sur toute la hauteur avant la conversation, sans texte (infobulle et libellé d'accessibilité conservés) ; les petits traits de la voix de l'utilisateur passent de 14 à 42.

**Justification** : Correctif : mise en page corrigée (un bouton, une place), aucune fonction nouvelle ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : bouton « Parler à l'Assistant » en croissant sur le côté sans texte ; tripler les barres du visualiseur humain. Non vérifié par capture ni dans Electron (42 barres × 7 px : coupées si la pilule est trop étroite). `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.13.2.0.283 — 2026-12-01

- **Animation du maillage tétraédrique, chorégraphie refaite** (elle allait à l'envers de la demande) : 0–6 s assemblage depuis l'éclaté, tétraèdres de couleurs variées qui rejoignent leur place un à un ; 6–8 s tous prennent la même couleur et leurs arêtes se tracent ; 8–20 s coupe le long de X, chacun glisse vers +X en s'effaçant, un à un ; 20–32 s retour le long de Z (hauteur), de bas en haut, chacun redescend à sa place en apparaissant ; puis coupe et retour en boucle jusqu'à la fin du tranchage. Effacement par tramage fixe à l'écran (pas de transparence triée, pas de scintillement). Arêtes tirées des coordonnées barycentriques (`tetBary`), ordre et couleur d'une graine par tétraèdre (`tetSeed`). Les deux shaders compilent et se lient en WebGL1 et WebGL2 (vérifié dans Electron) ; l'ancien nom `centroid` échoue bien en WebGL2.
- **Moteur sans réponse** (message « … pas de réponse du système de calcul ») : l'étape en cours prend le tourniquet 10 de la planche (remplissage conique orange) et les bandes défilantes de la barre passent en gris clair / rouge. L'attente simplement longue garde les comètes et les bandes grises.

**Justification** : Add-ins : nouvel état visuel (moteur sans réponse) ; la nouvelle chorégraphie corrige le comportement demandé pour une fonction de cette même version Mineur (pas un nouvel ensemble de fonctions : Mineur non levé) ; Correctif remis à 0 ; Builds incrémenté. Demandes : tétraèdres en éclaté qui se remettent en place, couleur unique, arêtes, dissipation un par un le long de X puis animation inverse le long de Z ; dans le cas « pas de réponse », animation 10 et bandes gris clair / rouge. Vérifié : type-check, qualité, 12 tests, compilation réelle des shaders. Non vérifié : le rendu de l'animation dans l'application.

## alpha-0.2.3.1.13.1.1.282 — 2026-12-01

Animation du maillage tétraédrique : le maillage n'apparaissait pas (les modèles, eux, disparaissaient). Cause : l'attribut de sommet s'appelait `centroid`, mot réservé de GLSL ES 3.00 ; Babylon traduit les shaders dans cette version sous WebGL2, le shader ne compilait donc pas. Attributs renommés `tetCenter` / `tetDelay` ; shaders sortis dans `viewport/tetPreviewShaders.ts`, avec un test qui refuse les mots réservés (il échoue avec l'ancien nom). Les modèles ne sont plus masqués qu'une fois le shader compilé ; en cas d'erreur de compilation, ils restent visibles et l'erreur est journalisée.

**Justification** : Correctif : corrige un bogue de la fonction ajoutée en 13.0.0.279, sans fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Demande : le maillage tétraédrique n'apparaît pas, le STL disparaît. Vérifié : type-check, contrôle de qualité, 7 tests. Non vérifié : le rendu dans Electron (compilation réelle du shader sur la carte graphique).

## alpha-0.2.3.1.13.1.0.281 — 2026-12-01

Panneau de progression du tranchage : quand l'étape en cours dure plus que prévu (plus de 10 s, même seuil que le message d'attente), la partie grise de la barre défile en bandes diagonales gris clair / gris foncé, comme des bandes de chantier. Défilement lent, contraste doux (pas de clignotement) ; arrêté si le système demande moins de mouvement.

**Justification** : Add-ins : petit ajout visuel (un indicateur), pas un ensemble de fonctions (Mineur non levé) ; Correctif remis à 0 ; Builds incrémenté. Demande : bandes de chantier défilantes dans la partie grise de la barre si une opération prend plus de temps que prévu. Non vérifié à l'écran.

## alpha-0.2.3.1.13.0.1.280 — 2026-12-01

Le son de démarrage n'apparaît plus dans le panneau de lecture de Windows (barre des tâches, « Apex » en lecture avec précédent / pause / suivant). Cause : le splash le jouait avec un `<audio>`, que Chromium inscrit dans les contrôles média du système. `electron/splash-process.cjs` le joue maintenant avec la Web Audio API (`AudioBufferSourceNode`, base64 décodé à la main à cause de la CSP du splash), non inscrite ; la balise `<audio id="splash-sound">` est retirée de `electron/splash.html`. Le processus du splash attend toujours la fin du son avant de s'arrêter.

**Justification** : Correctif : comportement non voulu corrigé (le son s'affiche dans le système), aucune fonction nouvelle ; Add-ins non levé (aucun bouton ni ajout) ; Mineur, Moyen et au-dessus non levés (pas de nouvelle fonction ni de refonte) ; Builds incrémenté. Demande : « peut-on faire en sorte que le son de démarrage d'Apex ne soit pas lu dans la Taskbar ? », puis « versionne pour le splash ». Vérifié : Apex relancé sans erreur dans le log. Non vérifié : le panneau a-t-il disparu et le son joue-t-il encore (pas d'accès à l'écran ni au son) ; pas de test automatisé du splash. Note : `apex/VERSION` était resté à `alpha-0.2.3.1.12.0.1.226` alors que l'interface était à `13.0.0.279` ; il est réaligné sur ce numéro.

## alpha-0.2.3.1.13.0.0.279 — 2026-12-01

Animation du maillage tétraédrique pendant le tranchage (Element Ardor).
- **Moteur** (modification mineure, autorisée par l'utilisateur) : `core/preview.py` (nouveau) publie, à la fin de l'étape « tetrahedralization », un échantillon du maillage (au plus 60 000 tétraèdres, graine fixe) ; `slice_cli.py` l'écrit en float32 (`apercu_tetraedres.f32`, dossier du tranchage) et émet `{type: 'tet_mesh', path, tets, total}`. Appel ajouté dans `main._ingest_stage`. Calcul et G-code inchangés ; une erreur de l'aperçu n'arrête jamais le tranchage. Contrat inchangé (15) : ajout compatible noté dans `slicer_engine/CONTRACT_CHANGES.md`. Tests `tests/test_preview.py` (4).
- **Electron** : `engine-runner.cjs` lit le fichier (seulement dans le dossier du tranchage, taille multiple de 48 octets) et le transmet en `Float32Array`.
- **Interface** : `sliceController` émet `apex-slice-tet-preview` (déclaré dans `apexEvents.ts`), `null` à la fin du tranchage. `viewport/viewportTetPreview.ts` masque les modèles du plateau et dessine les tétraèdres (shader) : ils se détachent lentement, du haut vers le bas, en rétrécissant autour de leur centre et en s'écartant du centre du modèle (chacun 4 s, le dernier commence à 14 s), teinte grise qui tire vers l'orange en se détachant. Fin du tranchage : maillage supprimé, modèles réaffichés. Géométrie pure dans `utils/tetPreviewGeometry.ts` (repère moteur Z haut → scène Y haut, recalage vertical sur le bas des modèles), testée.
- Qualité : `SlicingProgressPanel` (complexité 17) et `sliceController.start` (15 → 13, dette existante) découpés ; l'appel du viewport passe par `setupViewportLifecycle` pour ne pas allonger `Viewport3D`.

**Justification** : Mineur : nouvelle fonction visible qui traverse moteur, Electron et interface (plus qu'un bouton, Add-ins) ; Moyen non levé (pas de refonte, contrat compatible) ; Add-ins et Correctif remis à 0 ; Builds incrémenté. Demande : animation du maillage tétraédrique généré, décomposé lentement, après la tétraédralisation pour Element Ardor, avec droit de modifier le moteur pour des changements mineurs. Vérifié : type-check, 307 tests de l'interface, 4 tests moteur, émission réelle par `main.py slice` sur `l_shape_overhang.stl` (1 677 tétraèdres, fichier de 80 496 octets). Non vérifié : le rendu dans Electron (animation, recalage sur les modèles), les gros maillages, l'exécutable du moteur empaqueté (à reconstruire pour embarquer l'aperçu). Note : sous Git Bash, `vitest` échoue (« reading 'config' ») quand le chemin est en `r:` minuscule ; lancé depuis `R:` il passe.

## alpha-0.2.3.1.12.2.13.278 — 2026-12-01

Panneau de progression du tranchage : le nom de chaque opération se termine par un point (`stepTitle`, `utils/sliceProgressView.ts`, sans doubler une ponctuation finale : « Démarrage du moteur… » reste tel quel). Les messages d'échec ne sont pas touchés.

**Justification** : Correctif : affichage non conforme à la demande ; pas de fonction nouvelle ; Builds incrémenté. Vérifié : type-check. Non vérifié : les tests (`vitest` 5.0.5 échoue sur tous les fichiers, « Cannot read properties of undefined (reading 'config') », y compris des tests non touchés : environnement de test en cours de changement par une autre session).

## alpha-0.2.3.1.12.2.12.277 — 2026-12-01

Panneau de progression du tranchage : le nom de l'étape en cours n'est plus en italique.

**Justification** : Correctif : mise en forme non conforme à la demande ; pas de fonction nouvelle ; Builds incrémenté. Le texte « N % effectués » reste en italique (non demandé).

## alpha-0.2.3.1.12.2.11.276 — 2026-12-01

Interrupteur de perspective voisin du bouton « Découper le plateau » : l'attraction du verre (`useGlassReaction`) ne s'exerce plus quand le pointeur est sur un autre contrôle (`isOverOtherControl`), pour que la matière ne gonfle plus par-dessus l'interrupteur.

**Justification** : Correctif : corrige un défaut signalé, pas de fonction nouvelle ; Builds incrémenté. Demande : rendre l'interrupteur cliquable malgré l'attraction du bouton. Cause exacte non reproduite (navigateur indisponible) : correction non vérifiée à l'écran.

## alpha-0.2.3.1.12.2.10.275 — 2026-12-01

Panneau de progression du tranchage : l'étape en cours prend le tourniquet « 02 bis » choisi sur la planche (deux comètes opposées sur l'anneau extérieur, 1,1 s par tour ; double arc intérieur en sens inverse, 0,8 s), à la place de l'arc classique.

**Justification** : Correctif : remplace l'apparence de l'étape en cours, pas de fonction nouvelle ; Builds incrémenté. Demande : appliquer l'animation retenue. Animation coupée si le système demande moins de mouvement. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.9.274 — 2026-12-01

Panneau de progression du tranchage : même arrière-plan que la barre des espaces (`Sidebar`, `.toolbar`) : fond `rgba(10, 15, 26, 0.25)`, flou 4 px, même ombre portée (au lieu du verre plus opaque des panneaux latéraux, 0,5 et 16 px).

**Justification** : Correctif : apparence du panneau alignée sur la demande ; pas de fonction nouvelle ; Builds incrémenté. Le filtre clair de l'Accueil de la barre n'est pas repris (le panneau n'apparaît pas à l'Accueil). Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.8.273 — 2026-12-01

Aucun changement du code : sur la planche de choix des tourniquets, ajout du concept « 02 bis » (deux comètes opposées à l'extérieur, double arc contrarotatif à l'intérieur), montré à 80, 40 et 20 px.

**Justification** : Builds seul : proposition à valider, l'interface n'est pas modifiée ; niveaux supérieurs non levés. Demande : le 02 avec des comètes à la place des arcs extérieurs, montré sur l'artéfact.

## alpha-0.2.3.1.12.2.8.272 — 2026-12-01

Aucun changement du code : planche de dix concepts de tourniquet rond orange (page de choix hors application) pour l'étape en cours du panneau de tranchage.

**Justification** : Builds seul : aucune modification de l'interface, seulement des propositions à choisir ; niveaux supérieurs non levés. Demande : afficher dix idées d'animation de chargement circulaire pour en choisir une.

## alpha-0.2.3.1.12.2.8.271 — 2026-12-01

Panneau de progression du tranchage : facteur de longueur (largeur) ramené de 1,5 à 1,3, soit 400 px (308 x 1,3 = 400,4).

**Justification** : Correctif : dimension du panneau non conforme à la demande ; pas de fonction nouvelle ; Builds incrémenté. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.7.270 — 2026-12-01

Panneau de progression du tranchage : longueur (largeur) multipliée par 1,5, de 308 px à 462 px, toujours collé au bord droit.

**Justification** : Correctif : dimension du panneau non conforme à la demande ; pas de fonction nouvelle ; Builds incrémenté. « Longueur » comprise comme la dimension horizontale. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.6.269 — 2026-12-01

Panneau de progression du tranchage : l'étape en cours est un tourniquet rond classique (arc orange qui tourne sur un anneau orange pâle) au lieu du cercle en pointillés vert.

**Justification** : Correctif : apparence de l'étape en cours non conforme à la demande ; pas de fonction nouvelle ; Builds incrémenté. Le reste du panneau reste vert. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.5.268 — 2026-12-01

Verrouillage des réglages pendant le tranchage : le flou ne rendait pas (un `backdrop-filter` imbriqué dans un panneau déjà en verre flouté est ignoré). Le contenu des panneaux est maintenant flouté directement (`filter: blur(4px)`, sélecteur `:has`) sous le voile et son message.

**Justification** : Correctif : le flou demandé ne s'affichait pas correctement ; pas de fonction nouvelle ; Builds incrémenté. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.4.267 — 2026-12-01

Panneau de progression du tranchage : croix de fermeture retirée pendant l'opération (et la confirmation d'annulation qui allait avec). Elle reste affichée après un échec ou une annulation, pour que le panneau puisse être fermé.

**Justification** : Correctif : retrait d'un contrôle demandé, pas de fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Conséquence : un tranchage en cours ne peut plus être annulé depuis l'interface. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.3.266 — 2026-12-01

Panneau de progression du tranchage : déplacé sous « Réglages Apex » (bord droit, même largeur, 26 px sous lui, d'après le cadre rouge de la capture) et repassé en vert (`#34f50a`, proche de la capture) au lieu de l'orange.

**Justification** : Correctif : emplacement et couleur du panneau (ajouté en 12.1.0.262) non conformes à la demande ; pas de fonction nouvelle ; niveaux supérieurs non levés ; Builds incrémenté. Le vert déroge à la règle « orange seul pour la mise en valeur », sur demande explicite de l'utilisateur. Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.2.265 — 2026-12-01

Vue orbitale (`orbitViewGizmo.ts`) : dès qu'un axe est choisi, les deux autres anneaux disparaissent (au lieu d'être estompés) et les flèches de sens apparaissent ; dès qu'un sens est choisi, tout le gizmo (anneau et flèches) disparaît pendant l'orbite. Un clic dans la vue arrête l'orbite et ré-affiche les trois anneaux.

**Justification** : Correctif : comportement d'affichage à corriger, pas de nouvelle fonction (Add-ins non levé). Demande : masquer les deux autres axes à la sélection, masquer le gizmo à la sélection du sens. `apex/VERSION` non mis à jour (dépôt absent). Non vérifié à l'écran ; pas de test ajouté (logique Babylon dans la classe).

## alpha-0.2.3.1.12.2.1.264 — 2026-12-01

Correctif : le bandeau du bas n'affiche que la description, donc « Arc de pivot de rotation. » (alors en titre) n'apparaissait pas ; la phrase est désormais au début de la description des deux infobulles des anneaux de Rotation.

**Justification** : Correctif : bogue d'affichage d'un texte déjà demandé ; pas de nouveauté (Add-ins non levé). Demande : « je ne vois pas "Arc de pivot de rotation." ». `apex/VERSION` non mis à jour (dépôt absent). Non vérifié à l'écran.

## alpha-0.2.3.1.12.2.0.263 — 2026-12-01

Infobulles de bas d'écran des anneaux de l'outil Rotation (`orcaRotateGizmo.ts`) : au survol « Arc de pivot de rotation — Maintenez le bouton gauche de souris enfoncé pour tourner l'objet autour de cet axe. » ; pendant le glissement « … Glisser sur les graduations pour la rotation par crans, glisser n'importe où ailleurs pour la rotation libre. » Textes de l'utilisateur, via `showBottomTip` / `hideBottomTip`.

**Justification** : Add-ins : nouveau texte d'aide sur un élément existant, petite chose ; pas de bogue corrigé (Correctif à 0), pas de nouvelle fonction (Mineur non levé) ; Builds incrémenté. Demande : ces deux infobulles pour les cercles de Rotation. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent). Non vérifié à l'écran.

## alpha-0.2.3.1.12.1.0.262 — 2026-12-01

Progression du tranchage dans un petit panneau et verrouillage des réglages pendant l'opération.
- `SlicingProgressPanel` remplace la boîte de dialogue floutée (`SlicingProgressModal`, `SlicingStepItem`, `SlicingSubsteps`, `SlicingConfirmCancel` supprimés) : rangée de marques d'étapes reliées par un trait (faite = disque coché, à venir = cercle en pointillés), nom de l'étape en cours, barre et « N % effectués ». Plus de fond flouté sur la fenêtre. Le moteur ne publie pas de compte (« 900/1 000 ») : seul le pourcentage réel est affiché. Les sous-barres de la tétraédralisation ne sont plus affichées. Logique pure dans `utils/sliceProgressView.ts` (testée).
- `SlicingLockOverlay` : pendant le tranchage, les panneaux de réglages (menu des catégories à gauche, « Réglages Apex » à droite) sont floutés avec le message « Le traitement est en cours. Vous ne pouvez pas modifier les paramètres pendant l'opération. »

**Justification** : Add-ins : nouveau panneau et nouveau voile, sans refonte d'architecture (Mineur non levé) ; pas de bogue corrigé (Correctif à 0) ; Builds incrémenté. Demande : panneau compact d'après la capture, puis flou des réglages avec ce message. Couleurs : orange `#f59e0b` (règle de mise en valeur) au lieu du vert de la capture. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent). Vérifié : type-check, 7 tests. Non vérifié à l'écran ; textes des infobulles (`data-apex-tooltip`) provisoires, à valider.

## alpha-0.2.3.1.12.0.1.261 — 2026-12-01

Correctif : la colonne latérale de l'Assistant (nouvelle conversation, compteur, parole) remplit toute la hauteur de la pilule ; les cases se partagent la hauteur (le compteur un peu plus haut) au lieu d'avoir une taille fixe.

**Justification** : Correctif : défaut d'affichage corrigé, aucune fonction nouvelle ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : « Les boutons doivent toujours remplir le panneau ». Non vérifié dans Electron ni par capture. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt absent).

## alpha-0.2.3.1.12.0.0.260 — 2026-12-01

Panneau « Réglages Apex » relevé de 60 px (`top` 284 px → 224 px, hauteur recalculée pour garder la même marge basse).

**Justification** : Builds seul : simple réglage de position, ni fonction nouvelle (Add-ins) ni bogue (Correctif) ; niveaux supérieurs non levés. Demande : « encore le lever ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de cette machine). Non vérifié à l'écran.

## alpha-0.2.3.1.12.0.0.259 — 2026-12-01

Mineur : nouvelle conversation, compteur de contexte et deux visualiseurs distincts pour l'Assistant, plus un filtre des hallucinations de Whisper.
- **Colonne latérale** (à gauche de la pilule, d'après le croquis fourni, dès qu'une conversation a démarré) : bouton « nouvelle conversation » (en haut), compteur de contexte (au milieu), bouton de parole (en bas) ; le fil de discussion est décalé d'autant. Avant la première phrase, le bouton « Parlez à l'Assistant. » reste dans la rangée du bas.
- **Nouvelle conversation** : efface l'affichage, l'historique du modèle, la réponse en cours (plus rien n'est écrit pour ce tour), la voix et les phrases en attente (`reset_conversation`).
- **Compteur de contexte** : part de la fenêtre du modèle occupée, en jetons (`/tokenize` du serveur) : il suit le nombre de messages, la quantité de texte et la complexité du contenu. Orange à partir de 80 %, rouge et « Contexte épuisé : démarrez une nouvelle conversation. » à 100 % : la conversation ne peut plus être continuée (le service met l'écoute en pause et ignore `ask` et `resume`). Pas de compactage. L'historique n'est plus tronqué à 6 messages.
- **Petits traits** (14 barres) : la voix de l'utilisateur (`mic.level`). **Voix de l'Assistant** : la sphère audio de `music-visualizer` (`components/assistant/audioOrb/`, dérivée de @yogesharc/thinking-orbs sous licence MIT, copiée avec sa licence), qui remplace l'animation « tâches de fond » pendant qu'il parle ; le service envoie le spectre de la voix en 32 bandes (`speech_levels`, 40 par seconde, analysé avant lecture).
- **Whisper** : les phrases apprises sur des sous-titres (« Merci d'avoir regardé cette vidéo », « Sous-titres réalisés par la communauté d'Amara.org », abonnements, crédits…) sont retirées de la transcription, phrase par phrase (`stt_filters.py`) ; « Merci. » seul est conservé.
- Supprimé : le bouton « Couper la voix » n'est plus à l'écran (déjà retiré à la version précédente).

**Justification** : Mineur : un ensemble de fonctions nouvelles (nouvelle conversation, limite de contexte avec ses règles, deux visualiseurs, filtre de transcription) et un changement de comportement du service (historique complet, conversation qui se termine), plus qu'un bouton (Add-ins) ; Moyen non levé (pas de refonte d'architecture, protocole rétrocompatible) ; Correctif non levé (aucun bogue) ; Add-ins et Correctif remis à 0 ; Builds incrémenté. Demande : le croquis de la colonne latérale, le bouton de nouvelle conversation, le compteur de contexte (pas de compactage, conversation pleine = terminée), les petits traits pour l'utilisateur et la sphère audio de `music-visualizer` pour l'Assistant, et l'exclusion des phrases que Whisper invente. `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de cette machine). Vérifié : 494 tests de l'interface, 41 tests Python, essai de bout en bout avec les vrais modèles 18/18 (contexte 105 sur 2 823 jetons après une question, remis à 0 par la nouvelle conversation, 110 messages de niveaux pendant une phrase), captures du banc d'essai (conversation, contexte plein). `check-limits` signale toujours deux dépassements d'une autre session (`Index`, `useThumbnailOrbit`). Non vérifié : le rendu dans Electron, la synchronisation son / sphère à l'oreille, le filtre Whisper sur du vrai son, la tenue d'une conversation longue jusqu'à 100 %. Textes des infobulles du bouton de nouvelle conversation et du compteur : propositions à valider.

## alpha-0.2.3.1.11.1.1.258 — 2026-12-01

Correctif : réglage du visualiseur de la voix de l'Assistant. Les barres sont deux fois plus petites (3 × 18 px au lieu de 6 × 36), leur espacement est divisé par 1,5 (4 px au lieu de 6) et leur nombre est doublé (14 au lieu de 7). Chaque barre interpole désormais entre les deux bandes voisines de sa position (`barTargets`), puisque 14 barres ne se répartissent plus par paires de bandes. Le bouton « Couper la voix » n'est plus affiché : retirés avec lui sa prop, son infobulle (`ASSISTANT_STOP_SPEAKING_TIP`) et `stopSpeaking` du hook (le message `stop_speaking` reste dans le protocole du service).

**Justification** : Correctif (ajustement de dimensions et de nombre, retrait d'un bouton, d'un composant déjà livré à la version précédente ; aucune fonction nouvelle) ; Add-ins non levé ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « Ne pas afficher le bouton pour couper le son de l'Assistant. Diviser par deux la taille des barres, diviser par 1.5 leur espacement et multiplier par 2 leur nombre ». `apex/VERSION` et `VERSIONS.md` non mis à jour (dépôt `apex` absent de cette machine). Vérifié : 473 tests, capture du banc d'essai (14 barres).

## alpha-0.2.3.1.11.1.0.257 — 2026-12-01

Add-ins : la pilule de l'Assistant n'a plus de champ de texte. Il ne reste qu'un bouton d'écoute « Parlez à l'Assistant. » (pause / reprise de l'écoute, mêmes infobulles qu'avant) et un visualiseur de la voix : sept barres verticales blanches, symétriques, sans lueur, qui sont des points au repos. Le service analyse chaque phrase avant de la jouer (8 bandes logarithmiques de 80 Hz à 8 kHz, normalisées par phrase, `research/assistant/speech_levels.py`, 25 tests Python) et envoie les niveaux au rythme de la lecture (message `speech_levels`, 40 par seconde) ; l'interface les lisse (montée rapide, retombée lente, indépendant de la cadence d'affichage, `utils/assistantLevels.ts`) et écrit les hauteurs directement sur les barres à chaque image, sans rendu React (`SpeechBars`). Inspiré du visualiseur audio de l'utilisateur (bandes, lissage, avance de 40 ms). Supprimés : le champ de saisie, le bouton d'envoi et leurs deux infobulles. Ajout du script `dev:lab-assistant-pill`.

**Justification** : Add-ins (nouveau visualiseur, nouveau bouton ; le champ de texte retiré est une simplification de ce même composant) ; Correctif non levé (aucun bogue) ; Mineur et au-dessus non levés ; Builds incrémenté. Demande : « Retirer le champ de texte. Ne laisser qu'un bouton d'écoute avec "Parlez à l'Assistant.", et un visualiseur audio de barres verticales… en blanc et sans lueur externe… s'inspirer de music-visualizer ». Dépôt `apex` partagé absent de cette machine : `apex/VERSION` et `VERSIONS.md` non mis à jour (à reporter). Vérifié : 47 tests de l'Assistant, `tsc` sans erreur sur ces fichiers, capture du banc d'essai (barres animées pendant la voix simulée). Non vérifié : la synchronisation son / barres avec le vrai service et la vraie voix.

## alpha-0.2.3.1.11.0.0.256 — 2026-12-01

Mineur : suppression du mode « Classique » (interface à plat, noir et blanc, sans verre, flou, sons ni animations). Il n'existe plus qu'une interface, LiquidGlass. Supprimés : `src/components/classic/` (ClassicApp, ClassicPanels, FlatUi), `src/styles/flat.css`, `utils/interfaceMode.ts` (choix de l'interface, plafond de 25 images/s, `isFlatUi`), `utils/plateShadingPrefs.ts` (ombrage du plateau propre au mode à plat) et `docs/CLASSIC_INTERFACE.md` ; la case « Interface à plat au prochain lancement » et le bouton « Relancer l'app » de Paramètres ; l'argument `--ui=` / `APEX_UI`, `launchUi` du pont, l'IPC `apex:relaunch` et l'écran de démarrage plat (Electron) ; les branches « à plat » du viewport (`flat` de l'état, contour de sélection blanc, lettres d'axes, matériau uniforme, plafonnement de cadence, grille et fond masqués, absence de pipeline de rendu) ; celles de la fermeture, du rideau et de l'info-bulle des contours en l'air. Les dernières lignes de `scripts/quality-baseline.json` concernant ces fichiers sont retirées. Le message d'avertissement GPU (`GpuWarningFrame`) devient unique. L'Assistant (cercle du coin inférieur droit, Thinking Orb) s'appuie sur ce même rendu.

**Justification** : Mineur : une fonctionnalité entière (un mode d'interface, avec ses réglages, ses arguments de lancement et ses branches de rendu) disparaît, ce qui est plus qu'un ajout de bouton (Add-ins) ou une correction (Correctif) ; Moyen non levé (aucune refonte d'architecture : le chemin LiquidGlass reste tel quel) ; Majeur et au-dessus non levés ; Add-ins, Correctif remis à 0 ; Builds incrémenté. Demande : « Faudrait supprimer ce mode Classique. Ça peut tourner sur 1050 Ti, alors je vois pas bien ce que je peux faire de plus pour eux » (réponse 10), puis « Continue ». Dépôt `apex` partagé absent de cette machine : `apex/VERSION` et `VERSIONS.md` non mis à jour (à reporter). Vérifications : `tsc` sans erreur nouvelle, 466 tests réussis ; `check-limits` signale deux dépassements qui ne viennent pas de ce changement (`Index` 153 lignes, `useThumbnailOrbit` 81 lignes), `pnpm build` non lancé, rendu non revalidé dans Electron.

## alpha-0.2.3.1.10.12.4.255 — 2026-11-29

Correctif : le fond « Grille infinie » n'a plus de graduations (tous les traits ont la même épaisseur et la même teinte : plus de traits principaux tous les 5 carreaux) et reprend le rendu du Viewport3D : fond plat `#33373f` (celui de la page derrière le viewport, `Index.tsx`), plus de lueur d'horizon ni de vignette, traits de la couleur `uMajorColor` de la grille du viewport fondus par transparence (0,6 de face, estompés vers l'horizon). Le cadre `HomeBackground` prend aussi `#33373f` pour ce fond. À valider à l'œil : l'opacité de face (`LINE_ALPHA`) est entre celle des traits fins (0,2) et principaux (0,75) du viewport. Non vérifié à l'écran (build de développement OK, 410 tests passent).

**Justification** : Correctif (ajustement d'un fond existant, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « la grille ne doit pas avoir de graduations … les couleurs et l'éclairage doivent être les mêmes que ceux du Viewport3D ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.12.3.254 — 2026-11-29

La sphère de l'Assistant n'est animée que pendant que la pilule est ouverte : prop `paused={!open}` d'`Orb`. Figée tant qu'on n'a pas cliqué ; elle s'anime à l'ouverture et se fige de nouveau (sur sa dernière image) à la fermeture. (Numéro pris après les entrées 251 à 253 d'une autre passe sur le même dépôt.)

**Justification** : Builds seul (réglage d'une prop sur un élément existant : Correctif et Add-ins non levés ; niveaux supérieurs non levés). Demandes : « Tant qu'on n'a pas cliqué, la sphère ne doit pas être animée » et « si on referme, la sphère doit se remettre en statique ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.12.3.253 — 2026-11-29

Correctif : le fond « Grille infinie » (introduit en 10.8.0.239) est maintenant FIXE (le moteur ne dessine qu'une image, option `animated: false` de `DigitalStorm` / `startDigitalStorm`), à carreaux plus petits (côté 0,4 au lieu de 1), sol et plafond seulement (pas de parois latérales), estompage vers l'horizon conservé. Écart avec l'entrée 239 : le défilement lent y est supprimé. Non vérifié à l'écran (build de développement OK, 410 tests passent).

**Justification** : Correctif (ajustement d'un fond existant, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « la grille ne doit pas être animée et doit ressembler à [l'image de référence], sans les grilles du côté et avec des carreaux plus petits ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.12.2.252 — 2026-11-29

Correctif : la liste d'un `ApexSelect` en mode `block` (Licence, Fond d'écran) ne flotte plus par-dessus la page : elle se déplie en ligne sous le champ et pousse les contrôles du dessous, hauteur animée (grid-template-rows 0fr → 1fr, chevron qui pivote, sans animation si le système réduit les animations). Se referme au choix, à Échap ou au clic ailleurs. `ApexSelect` découpé en `OptionList`, `InlineSelect` et `PopoverSelect` (le menu flottant de la barre d'outils est inchangé). Non vérifié à l'écran (build de développement OK, 410 tests passent).

**Justification** : Correctif (comportement d'un contrôle existant, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « quand il est développé, il doit décaler les contrôles en dessous pour ne pas faire de superpositions, avec une animation fluide ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.12.1.251 — 2026-11-29

Correctif : la liste déroulante d'un `ApexSelect` en mode `block` (Licence, Fond d'écran) avait la largeur minimale de 140 px, alignée à droite, bien plus étroite que le champ. Elle prend maintenant exactement la largeur du champ (variable Radix `--radix-popover-trigger-width`) et s'aligne à gauche. Non vérifié à l'écran.

**Justification** : Correctif (défaut d'affichage, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « le drop down est tout petit par rapport à la taille du contrôle ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.12.0.250 — 2026-11-29

Add-ins : un clic sur le cercle de l'Assistant (coin inférieur droit) le développe en pilule de 448 × 95 px (largeur lue sur le cadre rouge de la capture fournie, hauteur du cercle), vers la gauche, bord droit fixe, la sphère restant à son extrémité droite ; un second clic (ou Entrée / Espace au clavier) la referme. Animation de largeur 0,35 s. La pilule est vide pour l'instant : son contenu reste à définir.

**Justification** : Add-ins (nouveau comportement d'interface) ; Correctif non levé (aucun bogue) ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « Cliquer sur l'Assistant développe le cercle en une pilule de cette taille ».

## alpha-0.2.3.1.10.11.0.249 — 2026-11-29

Add-ins : le cercle du coin inférieur droit porte son infobulle (`CustomTooltip`) : bulle de souris « Assistant » et texte du bandeau du bas « Assistant intelligent d'Apex, qui supporte la discussion vocale et tourne sans réseau directement sur votre ordinateur » (textes fournis par l'utilisateur). `CustomTooltip` gagne la prop `placement` (`'below'` par défaut, `'above-end'` : bulle au-dessus, alignée sur le bord droit) : la bulle sous le cercle sortait de l'écran. Le cercle est désormais enveloppé dans un `div` fixe qui porte sa taille et reçoit la souris.

**Justification** : Add-ins (nouvelle infobulle et nouvelle option de composant) ; Correctif non levé (aucun bogue corrigé) ; niveaux supérieurs non levés ; Builds incrémenté. Demande : infobulle « Assistant » + texte du bandeau du bas.

## alpha-0.2.3.1.10.10.1.248 — 2026-11-29

La sphère du cercle du coin inférieur droit tourne deux fois moins vite (prop `speed={0.5}` d'`Orb`, défaut 1).

**Justification** : Builds seul (réglage d'une valeur sur un élément existant : Correctif et Add-ins non levés ; niveaux supérieurs non levés). Demande : « Diviser par deux la vitesse de rotation de la sphère ».

## alpha-0.2.3.1.10.10.1.247 — 2026-11-29

Le facteur de taille du cercle du coin inférieur droit passe de 2 à 1,7 (56 px → 95 px ; sphère 89 px), constante `SCALE` de `CornerGlassCircle.tsx`.

**Justification** : Builds seul (réglage de taille d'un élément existant : Correctif et Add-ins non levés ; niveaux supérieurs non levés). Demande : « 1.7 ».

## alpha-0.2.3.1.10.10.1.246 — 2026-11-29

Le cercle du coin inférieur droit passe au facteur 2 sur sa taille de base (56 px → 112 px, au lieu de ×1,3 = 73 px) ; la sphère garde sa proportion (104 px). Facteur centralisé dans la constante `SCALE`. Aucun facteur « 1,5 » n'existait dans le code : lu comme le facteur de taille du cercle (celui demandé était 1,3).

**Justification** : Builds seul (réglage de taille d'un élément existant : Correctif et Add-ins non levés ; niveaux supérieurs non levés) ; le chiffre de Correctif reste 1 car il n'y a pas de remise à zéro à faire sans nouveau niveau levé. Demande : « Remplacer le facteur de 1.5 par 2 pour la taille ».

## alpha-0.2.3.1.10.10.1.245 — 2026-11-29

Correctif : la sphère n'était pas centrée dans le cercle du coin inférieur droit. Le contenu du panneau (`.content`) ne faisait que la hauteur de la sphère (68 px) et restait calé en haut du cercle (73 px) ; il occupe maintenant toute la hauteur (`flex-1`) et la sphère est centrée dans les deux sens.

**Justification** : Correctif (bogue de centrage de l'ajout précédent, aucune fonction nouvelle) ; Add-ins non levé ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « Pas tout à fait centrée ».

## alpha-0.2.3.1.10.10.0.244 — 2026-11-29

La sphère du cercle du coin inférieur droit passe de 48 à 68 px (le cercle fait 73 px) : elle paraissait trop petite.

**Justification** : Builds seul (réglage d'une taille sur un élément existant, ni bogue ni fonction nouvelle : Correctif et Add-ins non levés ; niveaux supérieurs non levés). Demande : « La sphère est aussi trop petite ».

## alpha-0.2.3.1.10.10.0.243 — 2026-11-29

La sphère du cercle du coin inférieur droit est remise à l'état par défaut du paquet (`idle`, sans prop `state`) au lieu de « reasoning ».

**Justification** : Builds seul (réglage d'une valeur d'un élément existant, ni bogue ni fonction nouvelle : Correctif et Add-ins non levés ; niveaux supérieurs non levés). Demande : « le mettre à l'état par défaut ».

## alpha-0.2.3.1.10.10.0.242 — 2026-11-29

Add-ins : le cercle en verre du coin inférieur droit passe de 56 à 73 px (×1,3) et contient une sphère animée `Orb` (état « reasoning », 48 px) de `@yogesharc/thinking-orbs` 0.1.2 (MIT). Le paquet était déjà installé (épinglé, `pnpm-lock.yaml`), cité dans `src/utils/credits.ts` et listé dans `docs/THIRD_PARTY_LICENSES.md` : rien à ajouter aux citations.

**Justification** : Add-ins (nouveau contenu visible dans un élément d'interface) ; Correctif non levé (aucun bogue) ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « 1,3 fois plus gros, et ajouter à l'intérieur ce paquet ».

## alpha-0.2.3.1.10.9.1.241 — 2026-11-29

Correctif : le cercle en verre apparaissait en bas à GAUCHE. La classe Tailwind `fixed` était écrasée par `position: relative` de `.panel` (GlassPanel) ; le cercle utilise désormais `portal` (classe `.fixed` du panneau) avec `right/bottom: 12px`.

**Justification** : Correctif (bogue de placement de l'ajout précédent) ; Add-ins non levé (aucune fonction nouvelle) ; plus haut non levé ; Builds incrémenté. Demande : « Dans le coin inférieur DROIT, et retirer ce bandeau non demandé ».

## alpha-0.2.3.1.10.9.0.240 — 2026-11-29

Add-ins : cercle en verre flou (`CornerGlassCircle`, 56 px, même verre que `GlassPanel`) au coin inférieur droit de l'écran, rendu avec la rangée du bas du plateau. Non interactif ; son texte d'infobulle reste à fournir par l'utilisateur.

**Justification** : Add-ins (nouvel élément d'interface) ; Correctif non levé (aucun bogue) ; niveaux supérieurs non levés ; Builds incrémenté. Demande : « Au coin inférieur droit, ajouter un cercle en panneau flou ».

## alpha-0.2.3.1.10.6.3.236 — 2026-11-29

Correctif : au survol d'une carte de projet récent, la case de sélection ne suivait pas l'agrandissement. L'échelle (1,06 au survol, 1,025 à l'appui) est désormais portée par l'enveloppe `.cardWrap`, qui contient la carte et la case ; le fond et l'ombre « avancés » s'appliquent aussi quand c'est la case qui est survolée.

**Justification** : Correctif (défaut d'animation de l'ajout précédent, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « Quand la carte est survolée, la case à cocher n'est pas concernée par le changement de taille et de position ».

## alpha-0.2.3.1.10.6.2.235 — 2026-11-29

Correctif : la case de sélection des projets récents apparaissait hors de la carte. Posée en absolu, elle se plaçait par rapport à l'enveloppe de l'infobulle (`position: relative`, minuscule) et non par rapport à la carte. C'est désormais une enveloppe `.select` qui est placée en bas à droite de la carte ; la case reprend telle quelle le style d'`ApexCheckbox` (le contour et le fond ajoutés à la version précédente sont retirés), arrondie en cercle (`border-radius: 50%`).

**Justification** : Correctif (bogue de placement et de style de l'ajout précédent, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « Elle est en dehors de la carte, avec un contour, et carrée. Utiliser le composant de case à cocher d'Apex » puis « Avec le style rond ».

## alpha-0.2.3.1.10.8.0.239 — 2026-11-29

Add-ins : option « Fond d'écran » dans Paramètres › Affichage : « Orage numérique » (fond actuel, défaut) ou « Grille infinie » (espace 3D sans limite, grille au sol et au plafond, teintes de la grille du Viewport3D, estompage progressif vers l'horizon, défilement lent, figé si le système réduit les animations). Appliqué à l'Accueil et à Paramètres, au changement immédiat. Même boucle WebGL que l'orage (`DigitalStorm` accepte un `fragment`), shader `infiniteGrid.frag`, préférence `utils/backgroundPrefs.ts` (testée).
Bogue corrigé dans la même passe : la liste « Licence » s'affichait en noir (pastille compacte d'`ApexSelect` héritant d'une couleur sombre). Nouvelle prop `block` (look champ de formulaire), utilisée par Licence et Fond d'écran.
Non vérifié à l'écran (build de développement OK, 410 tests passent) ; le shader n'est pas passé par `pnpm check:photosensitivity` (aucun clignotement par construction).

**Justification** : Add-ins (nouvelle option, pas de refonte) ; le correctif du bogue de Licence est inclus dans ce numéro ; Mineur non levé ; Correctif remis à 0 ; Builds incrémenté. Demandes : « laisser choisir le fond d'écran … option dans les Paramètres » et « le contrôle de licence est affiché en noir ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.7.1.238 — 2026-11-29

Correctif : l'espace Paramètres reprend le fond de l'Accueil (orage numérique). `HomeBackground` extrait de `HomePanel.tsx` vers `HomeBackground.tsx` (prop `onReady` facultative : l'Accueil seul annonce `apex-home-ready`), utilisé par `ParamsPanel`. Non vérifié à l'écran ; pas de test (rendu WebGL).

**Justification** : Correctif (changement d'apparence, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « mettre dans l'espace Paramètres le fond d'Accueil ». `apex/VERSION` non mis à jour : dépôt absent.

## alpha-0.2.3.1.10.7.0.237 — 2026-11-29

Add-ins : nouveau panneau « Paramètres du projet » à côté de « Paramètres » (espace Paramètres), à onglets : Informations de base (auteur, nom du modèle, licence, description), Photos, Nomenclature, Guide d'assemblage, Autres fichiers, chacun avec « Ajouter un fichier » et liste des fichiers joints. Traductions corrigées : « Des photos » → « Photos », « Ajouter un Fichier » → « Ajouter un fichier », « Autres » → « Autres fichiers ». État dans `utils/projectInfo.ts` (testé, 5 tests ; le test a révélé et fait corriger un doublon au sein d'un même lot). Limite connue : l'état vit le temps de la session, il n'est pas encore écrit dans le 3MF. Textes d'infobulle provisoires, à valider par l'utilisateur.

**Justification** : Add-ins (nouveau panneau, aucune refonte) ; Mineur non levé (pas de nouvelle fonction structurante) ; Correctif remis à 0 ; Builds incrémenté. Demande : « ajouter un panneau Paramètres du projet regroupant les écrans en onglets (corriger les erreurs de traduction) ». `apex/VERSION` et `VERSIONS.md` non mis à jour : dépôt `apex` absent de cette machine.

## alpha-0.2.3.1.10.6.1.234 — 2026-11-29

Correctif : la case de sélection des projets récents était invisible. Le style de `ApexCheckbox` (`position: relative`, fond blanc à 8 %) l'emportait sur celui de la carte : la case restait dans le flux sous la carte, et son fond se confondait avec la teinte de la carte. Sélecteur `.cardWrap .select` plus spécifique et fond/contour plus marqués.

**Justification** : Correctif (bogue d'affichage de l'ajout précédent, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « Je ne vois pas la petite case ».

## alpha-0.2.3.1.10.6.3.236 — 2026-11-29

Correctif : régression de 10.6.2.235. Le `zOffset = -4` du disque de verre était permanent ; or les boutons d'action du plateau partagent ce matériau, donc ils passaient devant les traits de la grille (couches de flou) et leurs icônes (plans posés juste au-dessus) disparaissaient, et le disque recouvrait les axes X et Y vus du dessus. Le décalage n'est plus appliqué que caméra sous le plateau (`viewportPlate.ts`, `scene.onBeforeRenderObservable`, 0 au-dessus). Vérifié dans l'app en direct : dessus = axes X/Y/Z visibles, boutons avec icônes, grille derrière eux ; dessous = dessous du modèle flouté (corrige toujours le clignotement). 403 tests passent ; pas de test automatisé (profondeur GPU).

**Justification** : Correctif (régression d'affichage, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « les axes X et Y ne se voient plus du dessus, les boutons sont affichés par-dessus les traits du plateau et sont dépourvus d'icônes ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.6.2.235 — 2026-11-29

Correctif : vue de dessous, le dessous d'un modèle posé (dans le même plan que le disque de verre) clignotait, net et clair, par-dessus le verre quand on bougeait la caméra, au lieu d'être flouté : égalité de profondeur (z-fighting). `glassDiscMat.zOffset = -4` (`viewportPlate.ts`) : le disque gagne l'égalité. Mesuré dans l'app en direct (cube posé sur le plateau) : dessous net avant, flouté après ; vue du dessus inchangée. Le correctif précédent (boutons masqués par-dessous) n'était pas en cause : même rendu net avec les boutons forcés actifs, et la capture floutée `blurRT` reste stable image par image. Pas de test automatisé : effet de profondeur GPU, non testable sans rendu (vérifié à la main). 403 tests passent.

**Justification** : Correctif (bogue d'affichage, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « la surface inférieure clignote quand on bouge la caméra et apparaît claire alors qu'elle devrait être floutée ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.6.1.234 — 2026-11-29

Correctif : Ctrl+S pouvait ouvrir deux boîtes « Enregistrer sous ». Deux garde-fous : l'enregistrement interactif est réentrant-protégé (`saveProjectInteractive` renvoie l'enregistrement en cours au lieu d'en lancer un second) et le processus principal ne montre qu'une boîte de projet à la fois (`apex:save-project-begin` partage la boîte déjà ouverte). Test ajouté (deux appels simultanés : une seule demande de boîte). Cause exacte du doublon non reproduite ici : si deux boîtes apparaissent encore, le repli de la boîte native vers celle d'Electron (message « boîte native en échec » dans la console du processus principal) est le suspect suivant. Non vérifié dans Electron (relance nécessaire).

**Justification** : Correctif (bogue, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « le raccourci ouvre deux boîtes au lieu d'une ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.6.0.233 — 2026-11-29

Add-ins : Accueil › Projets récents : une petite case à cocher en bas à droite de chaque carte (`ProjectCard`, `ApexCheckbox`) permet de sélectionner plusieurs projets. Dès qu'un projet est coché, les actions groupées (`ProjectBulkActions` : Dupliquer, Supprimer vers la corbeille, Désélectionner, avec le nombre de projets sélectionnés) remplacent les boutons « Nouveau projet » / « Importer un projet ». Textes d'infobulle rédigés par la session : à valider par l'utilisateur.

**Justification** : Add-ins (nouvelle case à cocher et nouvelle barre d'actions) ; Mineur non levé (pas de fonction majeure) ; Correctif non levé (pas de bogue) ; Builds incrémenté. Demande : « ajouter une petite case à cocher pour pouvoir sélectionner plusieurs projets à la fois et faire des actions groupées, afficher les actions groupées à la place des deux boutons ».

## alpha-0.2.3.1.10.5.0.232 — 2026-11-29

Add-ins : Vue orbitale en deux temps. Cliquer un anneau choisit l'axe ; deux flèches de rotation (sens inverse / sens direct) apparaissent alors sur l'anneau, de part et d'autre de son point le plus proche de la caméra, et suivent la vue. Cliquer une flèche lance l'orbite dans ce sens (la flèche active reste éclairée, et on peut changer de sens en cliquant l'autre). Avant, le clic sur l'anneau lançait directement l'orbite, toujours dans le même sens. `orbitViewGizmo.ts` (flèches, pointage en pixels écran) ; `orbitMath.ts` : `frontAngle` (testé) ; texte de l'infobulle « Vue orbitale » mis à jour (à valider par l'utilisateur). Non vérifié dans l'app.

**Justification** : Add-ins (nouveaux éléments d'interface : les flèches) ; Mineur non levé (pas de fonction majeure) ; Builds incrémenté. Demande : « une fois qu'on a sélectionné l'axe de rotation, on doit voir deux flèches de rotation […] pour sélectionner le sens ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.4.1.231 — 2026-11-29

Correctif : un arc de contours blancs segmenté en quatre apparaissait hors du plateau quand la caméra passait sous le plateau (lu comme un surlignage de la surface inférieure). C'étaient les 4 boutons d'action du plateau (`plateAction0..3` et leurs contours), toujours activés vus du dessous. Nouveau `viewport/plateActionsPolicy.ts` (`cameraAbovePlate`, `plateActionsEnabled`, 3 tests) ; `viewportPlateActions.ts` désactive `plateActionRoot` caméra sous le plateau (bascule suivie à chaque image, `setEnabled` seulement au changement de côté). Vérifié dans l'app en direct : boutons absents par-dessous, présents par-dessus ; 399 tests passent.

**Justification** : Correctif (bogue d'affichage, aucune fonction nouvelle ; repart de 0.228 d'une autre session en parallèle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « bogue de surlignage de la surface inférieure en-dessous du plateau » (capture jointe). `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.3.1.229 — 2026-11-29

Correctif : Ctrl+S sur un projet sans fichier construisait d'abord tout le 3MF (export du plateau, ajout du G-code, compression) puis seulement ouvrait la boîte « Enregistrer sous » : plusieurs centaines de ms de latence. Désormais la boîte est demandée immédiatement (`apex:save-project-begin`, nom proposé connu sans attendre le 3MF), le 3MF se construit pendant qu'elle est affichée, puis il est écrit au chemin choisi (`apex:save-project-commit`, rien n'est écrit sans choix préalable). L'addon natif de la boîte est chargé au démarrage (`warmUpSaveDialog`). Remplace `apex:save-project-as` (ADR 0007 mis à jour). Test ajouté (boîte demandée avant que le plateau soit prêt). Non vérifié dans Electron, délai réel non mesuré (relance nécessaire : `main.cjs`/`preload.cjs`) ; le temps propre à Windows pour afficher la boîte n'est pas sous notre contrôle.

**Justification** : Correctif (latence, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « Ctrl-S fait apparaître la boîte Windows avec beaucoup de latence, […] moins de 0.1s après le raccourci ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.3.0.228 — 2026-11-29

Add-ins : la barre d'onglets affiche au-dessus des onglets le chemin du fichier du projet en cours, ou « Sans titre » (composant `TopTabs`, hook `useProjectPath`, événement `apex-project-path` émis par `setCurrentProjectPath`) ; la barre est un peu plus haute (rangée de titre de 14 px). Le chemin est tronqué par la gauche s'il est long et ne change pas la largeur de la barre ; l'indicateur d'onglet reste mesuré par rectangles. L'enregistrement avant fermeture réécrivait déjà le projet ouvert depuis 10.2.7 (`saveProject` passe par `saveProjectTo`) : test ajouté qui le garantit. Non vérifié dans Electron.

**Justification** : Add-ins (nouvel élément d'interface : le titre) ; Mineur non levé (pas de fonction majeure) ; Builds incrémenté. Demande : « Même chose pour l'autoenregistrement à la fermeture. […] augmenter légèrement la hauteur de cette barre et afficher en haut le chemin d'accès du projet, sinon "Sans titre" ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.7.227 — 2026-11-29

Correctif : Ctrl+S / « Enregistrer le projet » sur un projet existant ouvrait toujours la boîte « Enregistrer sous » (et l'enregistrement avant fermeture créait un nouveau fichier horodaté). Le fichier du projet ouvert (projet récent ou importé) est maintenant retenu (`projectSave.ts` : `setCurrentProjectPath`, posé par `openProjectOnPlate`, effacé par « Nouveau projet ») et réécrit sur place, sans boîte, par le nouveau canal `apex:save-project-to` (écriture atomique, .3mf seulement, fichier existant exigé). Si le fichier a disparu, retour à la boîte ; après un « Enregistrer sous », ce fichier devient le projet en cours. Deux tests ajoutés. Non vérifié dans Electron (relance nécessaire : `main.cjs` et `preload.cjs` ne sont lus qu'au lancement).

**Justification** : Correctif (bogue d'enregistrement, aucune fonction nouvelle visible) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : « si le projet est un projet existant, enregistrer dans le projet existant ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.6.226 — 2026-11-29

Correctif : l'ouverture d'un projet attendait un second `apex-viewport-ready` qui ne vient jamais (le viewport est monté et préparé une fois au démarrage, étape « Ouverture du portail d'accès à l'espace virtuel 3D… » du splash, et reste monté, invisible, sur l'Accueil) : le garde-fou de 8 s était donc toujours atteint, d'où la lenteur. Nouveau `utils/viewportReadiness.ts` : l'état « prêt » est posé par `viewportLifecycle.ts` (remis à faux à la purge) et lu par `projectOpen.ts`, qui n'attend plus si le viewport est prêt. Non vérifié dans Electron.

**Justification** : Correctif (bogue de lenteur, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé ; Builds incrémenté. Demande : le viewport devrait être préchargé au démarrage (étape du splash), donc l'ouverture d'un projet ne devrait pas l'attendre. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.5.225 — 2026-11-29

Builds : réponse à une question (sens de l'étape « Ouverture de la Préparation… » de la barre d'ouverture d'un projet), aucun changement de code.

**Justification** : Builds seul (question, règle du 2026-11-29) ; Correctif et plus haut non levés, rien n'a été modifié. Demande : « "Ouverture de la Préparation", c'est quoi ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.5.224 — 2026-11-29

Builds (aucun changement de code) : question sur le rôle du deuxième nombre du numéro (Global). Réponse tirée de `docs/VERSIONING.md`.

**Justification** : Builds seul (simple réponse, ni défaut corrigé ni fonction ajoutée) ; Correctif, Add-ins et plus haut non levés. Demande : « le second numéro (donc 2) sert à quoi ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.5.223 — 2026-11-29

Builds (aucun changement de code) : recherche du passage de l'alpha 0.1 à 0.2 (Global 1 → 2). Réponse : aucune entrée n'en donne la date exacte ; le Global 1 (LiquidGlass v1 sans espaces de travail) est hors dépôt, et le dépôt commence au Global 2 le 2026-08-17.

**Justification** : Builds seul (simple recherche, ni défaut corrigé ni fonction ajoutée) ; Correctif, Add-ins et plus haut non levés. Demande : « Quand l'alpha est-elle passée de 0.1 à 0.2 ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.5.222 — 2026-11-29

Builds (règle de travail, aucun changement de code) : `CLAUDE.md` de `slicer_ux` (et sa copie `apex-ui/CLAUDE.md`), `apex-ui/docs/VERSIONING.md` et `CLAUDE.md` de `slicer_engine` disent maintenant que le dernier nombre (Builds) est incrémenté à la fin de **chaque** message et qu'il est le niveau monté par défaut quand il n'y a rien d'autre à monter (une question ne monte plus Correctif). Première application : cette entrée ne monte que Builds, 221 → 222.

**Justification** : Builds seul (changement de règle documentaire, ni défaut corrigé ni fonction ajoutée, donc ni Correctif ni Add-ins) ; plus haut non levé. Demande : « ce dernier numéro doit être incrémenté à CHAQUE fin de message, et est le numéro par défaut quand il n'y a rien d'autre à incrémenter ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local ; `config/APEX_VERSION` du moteur passe de `alpha-0.2.3.1.11.0.10.221` à `alpha-0.2.3.1.11.0.10.222`.

## alpha-0.2.3.1.10.2.5.221 — 2026-11-29

Correctif (aucun changement de code) : question sur le rôle du dernier nombre (`221`, Builds). Réponse tirée de `CLAUDE.md` et `docs/VERSIONING.md`.

**Justification** : Correctif (simple réponse, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Le dernier numéro (ici, 221) sert à quoi déjà ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.4.221 — 2026-11-29

Correctif (aucun changement de code) : recherche de la dernière version où le ViewCube n'était pas dans une fenêtre de verre. Aucune entrée ne note ce passage ; le composant `GlassPanel` apparaît en `alpha-0.2.3.1.3.1.0.221` (2026-10-31), et `ViewCube.tsx` l'utilise aujourd'hui.

**Justification** : Correctif (simple recherche, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « quelle est la dernière version où le ViewCube n'était PAS dans une fenêtre ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.3.221 — 2026-11-29

Correctif (aucun changement de code) : recherche de la période où l'interface était en cyan. Le cyan était la couleur de mise en valeur jusqu'à la décision de l'utilisateur du 2026-11-17 (ADR 0006, point 5) : l'orange `#f59e0b` devient LA couleur de surlignage. Aucune entrée de ce fichier ne note ce basculement.

**Justification** : Correctif (simple recherche, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Quand l'interface était-elle encore en cyan ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.2.221 — 2026-11-29

Correctif (aucun changement de code) : recherche de la dernière version où la pilule des catégories était encore flottante : `alpha-0.2.3.1.9.3.6.221` (2026-11-26), juste avant `9.3.7`.

**Justification** : Correctif (simple recherche, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Quelle est la dernière version où elle était flottante ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.1.221 — 2026-11-29

Correctif (aucun changement de code) : recherche dans l'historique de la version où la pilule des catégories (Qualité / Solidité / Vitesse) a cessé d'être flottante pour recouvrir le panneau de réglages : `alpha-0.2.3.1.9.3.7.221` (2026-11-26).

**Justification** : Correctif (simple recherche, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « quand la pilule a-t-elle été arrêtée d'être flottante pour être superposée au panneau latéral ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.2.0.221 — 2026-11-29

Add-ins : ouvrir un projet récent affiche une barre de progression « Lecture du projet… » (puis « Préparation des modèles… », « Ouverture de la Préparation… », « Mise en place sur le plateau… ») : événement `apex-project-opening`, composant `ProjectOpenProgress` monté dans `Index.tsx`, étapes émises par `openProjectOnPlate`. Correctif joint : le modèle d'un projet apparaissait couché. Le chargeur STL de Babylon échange déjà Y et Z (fichier Z vers le haut → scène Y vers le haut) ; `sceneStlBytes` faisait l'échange une seconde fois. Remplacé par `printerStlBytes`, qui écrit les coordonnées de l'imprimante telles quelles (test ajouté). Non vérifié dans Electron ; la durée de l'ouverture n'est pas réduite, seulement rendue visible.

**Justification** : Add-ins (nouvel élément d'interface : la barre) ; Correctif non seul, car la barre est une nouveauté ; plus haut non levé. Demande : « le modèle apparaît dans la mauvaise orientation ; le modèle met très longtemps à apparaître (mettre une barre de progression "Lecture du projet...") ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.1.1.221 — 2026-11-29

Correctif : l'image affichée avant le rendu vivant d'une carte de projet est maintenant le rendu du maillage lui-même, avec la même vue, le même cadrage et la même taille que la miniature interactive (`projectThumbnail` utilise `rasterMeshes`, constantes `ORBIT_*` déplacées dans `utils/threeMfThumbnail.ts`). L'image enregistrée dans le fichier (point de vue d'Orca/Bambu) ne sert plus que si le fichier n'a pas de maillage lisible. Code mort retiré (`paint`, `paintTriangles`). Tests passés ; non vérifié dans Electron.

**Justification** : Correctif (bogue d'affichage) ; Add-ins non levé ; plus haut non levé. Demande : « Faire en sorte que l'image du projet soit correcte aussi ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.1.0.221 — 2026-11-29

Add-ins : (1) la boîte « Enregistrer sous » de Windows (Common Item Dialog, addon natif `apex_filedialog.node`, ADR 0007) porte maintenant, à l'export du G-code, la case « Chiffrage multiniveau des headers » (cochée par défaut ; décochée, le fichier ne contient aucun bloc d'en-tête chiffré). Le texte n'est fabriqué qu'après la boîte (`apex:save-gcode-begin` / `-commit`, écriture limitée au chemin choisi). (2) Ctrl+S (et « Enregistrer le projet ») ouvre la boîte « Enregistrer sous » du projet : nom et dossier au choix, .3mf seulement, aucune option (`apex:save-project-as`) ; l'enregistrement silencieux avant fermeture est inchangé. Tests : `use-save-shortcut`, `projectSave` (annulation, état « modifié »), `gcodeExportHeader`. Vérifié : l'addon se charge dans Electron 44 et la case s'affiche dans la vraie boîte (lecture UI Automation), Échap renvoie `canceled`. Non vérifié : validation et écriture d'un fichier de bout en bout dans l'application.

**Justification** : Add-ins (une case et un raccourci, sans refonte des panneaux) ; Mineur non levé (pas de changement de fonctionnalité majeure) ; Correctif remis à 0 (niveau à droite d'Add-ins). Demande : « côté win32 […] une case "Chiffrage multiniveau des headers" à l'export G-code ; Ctrl-S enregistre le projet avec un dialogue sans options spéciales ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.0.2.221 — 2026-11-29

Correctif : les miniatures des projets récents de l'Accueil montraient l'image enregistrée dans le fichier (autre point de vue, mal cadrée) tant qu'on n'avait pas cliqué dessus. Une fois le maillage préchargé, la carte affiche maintenant directement le rendu vivant (`useThumbnailOrbit`, vue par défaut), identique à celui obtenu après interaction ; l'image enregistrée ne sert que le temps du chargement. Non vérifié dans Electron.

**Justification** : Correctif (bogue d'affichage, aucune fonction nouvelle ; repart de 0.228 d'une autre session en parallèle) ; Add-ins non levé ; plus haut non levé. Demande : « les projets ressemblent à ceci tant qu'on n'a pas cliqué sur la zone d'interaction : c'est moche, et la vue n'est pas la bonne ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.0.1.221 — 2026-11-29

Correctif : dans le menu du clic droit d'un projet, l'entrée « Supprimer » est rouge (texte et surlignage au survol ; mixin `item-danger` dans `styles/_dropdown.scss`). La suppression ne laisse plus le fichier en place : si la corbeille du système échoue, le fichier est supprimé directement (`apex:project-trash`). Cause probable du projet qui restait dans la liste : `main.cjs` et `preload.cjs` ne sont lus qu'au lancement ; sans relance d'Electron, `trashProject` n'existe pas et, sans notification, l'échec n'était pas visible. Non vérifié dans Electron (relance nécessaire).

**Justification** : Correctif (bogue de suppression et style) ; Add-ins non levé ; plus haut non levé. Demande : « Lors de la suppression, il ne disparaît toujours pas de la liste […] Le texte supprimer doit être rouge et le surlignage aussi (dans le dropdown) ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.10.0.0.221 — 2026-11-29

Mineur : le système de notifications est supprimé de l'application (décision de l'utilisateur, portée « partout »). Retirés : `utils/toast.ts`, `utils/notificationStore.ts`, `NotificationStack` (composant, styles, géométrie, mouvement, gestes `useCardMotion`/`useSwipeGesture`), la pile de l'interface classique et la notification de progression de la disposition automatique. Les 64 appels : erreurs et avertissements vont à la console (`console.error` / `console.warn`), les messages de succès ne sont plus annoncés. Aucun message d'erreur n'est donc plus visible à l'écran. `CLAUDE.md` et `docs/ARCHITECTURE.md` mis à jour, entrées de `quality-baseline.json` des fichiers supprimés retirées. Correctif joint : un projet supprimé disparaît aussitôt de la liste de l'Accueil (retrait immédiat, puis relecture du répertoire, même si l'action échoue). `@radix-ui/react-toast` et `sonner` restent dans `package.json` (dépendances du kit généré `components/ui`). Non vérifié dans Electron.

**Justification** : Mineur (retrait d'une fonctionnalité transversale notable) ; Moyen non levé (ni ajout ni refonte) ; niveaux à droite remis à 0 comme aux versions précédentes. Demande : « Doit aussi disparaître de la liste lors de la suppression. Supprimer le système de notifications ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.6.1.221 — 2026-11-29

Correctif : dans le menu du clic droit d'un projet récent, « Mettre à la corbeille » devient « Supprimer » (libellé, titre d'info-bulle et message de confirmation « … supprimé. »). L'action est inchangée : le fichier va toujours dans la corbeille du système, récupérable. Non vérifié dans Electron.

**Justification** : Correctif (changement de libellé, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « "mettre à la corbeille" : "supprimer" (ne pas changer l'action) ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.6.0.221 — 2026-11-29

Add-ins : un clic droit sur un projet récent de l'Accueil ouvre un menu déroulant (style commun des menus, info-bulle de bas d'écran par entrée) : Ouvrir, Afficher dans le dossier, Renommer (champ en place, Entrée valide, Échap annule ; l'horodatage du fichier est conservé, un nom déjà pris est refusé), Dupliquer (la copie devient le projet le plus récent), Copier le chemin, Mettre à la corbeille (corbeille du système : récupérable, pas de confirmation). Nouveaux canaux du processus principal `apex:project-reveal|trash|duplicate|rename`, tous limités au répertoire des projets ; liste relue après chaque changement (`useRecentProjects` renvoie `{ projects, reload }`). Textes des info-bulles rédigés ici, à valider. Non vérifié dans Electron (à relancer : `main.cjs` et `preload.cjs` ont changé).

**Justification** : Add-ins (nouveau menu contextuel) ; Mineur non levé (pas de fonctionnalité d'ampleur) ; Correctif non seul. Demande : « Un clic droit sur un projet doit afficher un dropdown avec des options (proposer des idées d'options) ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.5.3.221 — 2026-11-29

Correctif : la barre de progression de la miniature n'apparaissait que si l'on appuyait pendant le préchargement ; elle s'affiche maintenant pendant tout le préchargement du rendu de la carte (lecture du fichier, analyse du maillage), puis disparaît et ne revient plus. L'avancement est partagé par fichier (une carte qui s'affiche en cours de lecture reprend la barre là où elle en est) et le navigateur peint la barre avant chaque étape lourde. Non vérifié dans Electron.

**Justification** : Correctif (la barre ne s'affichait pas au bon moment) ; Add-ins non levé ; plus haut non levé. Demande : « Pendant le préchargement, je ne vois pas la barre de progression ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.5.2.221 — 2026-11-29

Correctif : rendu « bizarre » de la miniature orbitable : l'allègement à 120 000 triangles sautait un triangle sur deux (projet de 225 706 triangles), on voyait donc l'intérieur du modèle. `rasterMeshes` dessine désormais TOUS les triangles directement dans le tampon de profondeur (sans objet par triangle) ; écriture des pixels sans allocation. Préchargement : le maillage de chaque carte est lu dès son affichage, pendant les temps morts, une carte à la fois (cache par fichier, conservé au retour à l'Accueil), plus vite si le pointeur y entre ; la barre de progression ne s'affiche que si l'on appuie avant la fin du préchargement, jamais après. Test : `rasterMeshes` sans trou. Non vérifié dans Electron.

**Justification** : Correctif (rendu faux, comportement de la barre) ; Add-ins non levé (aucun élément nouveau) ; plus haut non levé. Demandes : « le rendu est bizarre » et « Le rendu doit être préchargé (…) la barre ne doit plus s'afficher après le préchargement ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.5.1.221 — 2026-11-29

Correctif : sens vertical de l'orbite de la miniature inversé : glisser vers le bas abaisse maintenant la vue (élévation = élévation − glissement vertical) ; glisser vers le haut la relève. Test mis à jour (`thumbnailOrbit.test.ts`). Non vérifié dans Electron.

**Justification** : Correctif (bogue de sens, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Le haut/bas est aussi inversé, corriger ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.5.0.221 — 2026-11-29

Add-ins : barre de progression en bas de la miniature d'un projet récent, même surlignage orange que le bouton Découper (3 px, `#f59e0b`) ; elle avance quand on appuie dans la fenêtre (lecture du fichier, analyse du maillage, premier dessin) puis s'efface. Corrections jointes sur l'orbite de la miniature : sens de rotation horizontal inversé (le modèle suit la souris) ; nouveau rendu logiciel à tampon de profondeur (`thumbnailRaster.ts`, testé) à la place du tracé de chemins : plus de « toile de triangles vides » en mouvement, rendu à 360 × 240 réduit en douceur, sinus et cosinus calculés une fois par point de vue ; le maillage se lit dès l'entrée du pointeur dans la carte. Non vérifié dans Electron.

**Justification** : Add-ins (nouvelle barre de progression) ; les corrections ne lèvent pas de niveau à elles seules ; Mineur non levé (pas de fonctionnalité d'ampleur). Demandes : « Le sens de rotation est inversé et le rendu est un peu nul » et « Ajouter une petite barre de progression en bas de la fenêtre ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.4.0.221 — 2026-11-29

Add-ins : à l'Accueil, la miniature d'un projet récent s'oriente à la souris : le bouton gauche glissé la fait tourner autour du modèle (lacet et élévation bornée), rendu à plat sans WebGL (`flatTriangles` accepte un point de vue et un cadrage stable, `paintTriangles`), maillage lu au premier appui ; un glissement n'ouvre pas le projet, un simple clic si. Composants `ProjectCard`, `useThumbnailOrbit`, `utils/thumbnailOrbit.ts` (testés). Correctif joint : le panneau Projets prend toute la hauteur restante de la colonne, de sorte que le panneau de la promesse finit en bas de la page ; la liste y défile. Non vérifié dans Electron.

**Justification** : Add-ins (nouvelle interaction sur une miniature : le plus petit ajout fonctionnel) ; Correctif non seul levé car il y a une fonction nouvelle ; Mineur non levé (pas de nouvelle fonctionnalité d'ampleur). Demandes : « La petite fenêtre doit être interagissable avec le bouton gauche qui orbite autour du modèle » et « Toujours modifier la taille du panneau Projets de manière à ce que le panneau Promesses et valeurs arrive en bas de la page ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.50.221 — 2026-11-29

Correctif : à l'Accueil, le sous-titre des projets récents est supprimé (texte « Cliquer pour prévisualiser… » et son style, qui annulait l'italique de la version précédente) ; la grille remonte sous les boutons avec un espace de 14 px. Le titre « Projets récents » reste. Non vérifié à l'écran.

**Justification** : Correctif (retrait d'un libellé, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « annuler et juste supprimer "Cliquer pour prévisualiser,..." ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.49.221 — 2026-11-29

Correctif : à l'Accueil, le sous-titre des projets récents est en italique, en casse normale (plus de majuscules ni d'espacement des lettres), corps 12 px. Non vérifié à l'écran.

**Justification** : Correctif (style de texte, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « En italique et pas tout en majuscule ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.48.221 — 2026-11-29

Correctif : à l'Accueil, le titre du bloc devient « Projets récents » et le sous-titre « Cliquer pour prévisualiser, double-cliquer pour ouvrir » (coquilles de la demande corrigées). Textes seuls ; le comportement des cartes n'est pas modifié. Non vérifié à l'écran.

**Justification** : Correctif (changement de libellés, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Remplacer "Projets" par "Projets récents" et "PROJETS RÉCENTS" par "Cliquer pour prévisualiser, double-cliquer pour ouvrir" ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.47.221 — 2026-11-29

Correctif : à l'Accueil, une carte de projet survolée ne s'incline plus (plus de perspective ni de rotation) : elle s'avance vers l'utilisateur, comme posée au-dessus des autres — agrandissement de 6 %, ombre portée sombre plus longue et plus douce, halo lumineux conservé. À l'appui : 2,5 % et ombre réduite. Non vérifié à l'écran.

**Justification** : Correctif (réglage d'animation de survol, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Quand elles sont survolées, elles ne doivent pas s'incliner mais s'avancer vers l'utilisateur ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.46.221 — 2026-11-29

Correctif : annulation du fondu de fin de liste des projets récents (version `…45.221`) : le composant `ProjectsScrollFade` est supprimé, l'Accueil retrouve `ExternalScrollArea` seul (état de `…44.221`). Non vérifié à l'écran.

**Justification** : Correctif (retour arrière d'une fonction demandée par erreur, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Annuler le changement au sujet du message "À la toute fin ici, les cartes projet doivent progressivement devenir floues… " ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.46.221 — 2026-11-29

Correctif : à l'Accueil, la teinte des cartes de projet récent est plus claire (fond 0,14 → 0,26 d'opacité en blanc bleuté plus clair, 0,26 → 0,38 au survol, halo un peu plus marqué) pour mieux les distinguer du panneau. Non vérifié à l'écran.

**Justification** : Correctif (réglage de couleur, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Mettre un filtre de couleur plus clair encore sur les cartes projet pour pouvoir les distinguer ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.45.221 — 2026-11-29

Add-ins : à l'Accueil, le bas de la liste des projets récents s'efface progressivement tant qu'il y a une suite (cartes transparentes par masque, floues par flou progressif en trois couches, déformées par un filtre de déplacement SVG façon verre) ; l'effet disparaît en fin de défilement. Nouveau composant `ProjectsScrollFade`. Non vérifié à l'écran (le rendu du `backdrop-filter: url()` est à confirmer dans Electron).

**Justification** : Add-ins (nouvel effet visuel, aucune correction de bogue) ; Mineur non levé (pas de fonction ni de panneau nouveau) ; plus haut non levé. Demande : « les cartes projet doivent progressivement devenir floues, déformées selon le verre, et transparentes ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.45.221 — 2026-11-29

Correctif : à l'Accueil, le bas de la liste des projets récents s'estompe progressivement tant qu'il reste des cartes à faire défiler, pour signaler qu'il y a une suite ; arrivé en bas, plus d'estompage. `ExternalScrollArea` expose `--scroll-more-below` (0 à 1) sur son conteneur ; masque dans `HomeProjects.module.scss`. Non vérifié à l'écran.

**Justification** : Correctif (finition d'affichage du défilement, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « les cartes projet doivent progressivement devenir transparentes à la toute fin ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.44.221 — 2026-11-29

Correctif : à l'Accueil, la zone défilante des projets récents dépassait de 14 px sous le panneau (compensation basse de 34 px pour un rembourrage de panneau de 20 px) et rognait les cartes de la dernière ligne. Elle ne dépasse plus que de 20 px, le rembourrage du panneau. Non vérifié à l'écran.

**Justification** : Correctif (bogue d'affichage) ; Add-ins non levé ; plus haut non levé. Demande : « Les cartes projet dépassent toujours un peu ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.43.221 — 2026-11-29

Correctif : un projet enregistré automatiquement portait le nom du G-code (« plateau »). Il prend maintenant le nom du premier modèle importé sur le plateau (extension retirée) ; à défaut de modèle nommé, le nom du G-code, puis « Projet ». Quand le viewport est démonté (autre espace), ce nom est déposé avec la copie 3MF (`PROJECT_NAME_KEY`). Test : `projectSave.test.ts`. Non vérifié dans Electron.

**Justification** : Correctif (comportement erroné du nom, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Quand un projet est enregistré automatiquement, il doit prendre le nom du premier modèle importé sur le plateau ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.42.221 — 2026-11-29

Correctif : à l'Accueil, la liste « Projets récents » utilisait la barre de défilement native (blanche, collée au bord, non assortie) et les cartes dépassaient du panneau. Elle utilise maintenant `ExternalScrollArea` (curseur flottant externe, comme les autres panneaux ; `data-scroll-edge` sur le panneau). Non vérifié à l'écran (pas d'essai dans Electron).

**Justification** : Correctif (bogue d'affichage, aucune fonction nouvelle ; repart de 0.228 d'une autre session en parallèle) ; Add-ins non levé ; plus haut non levé. Demande : « Corriger dans l'espace Accueil : le menu d'import a un curseur qui n'est pas assorti (curseur flottant) et les éléments dépassent ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.41.221 — 2026-11-28

Correctif : à l'Accueil, une partie du bouton « Découper le plateau » restait visible en haut à droite. Le calque de verre WebGL (`GlassPanelBackdrop`) est porté hors du panneau ; le `visibility: hidden` hérité d'Accueil / Paramètres ne le cachait donc pas. Il ne se dessine plus quand l'élément cible est en `visibility: hidden`. Non vérifié à l'écran (pas d'essai dans Electron).

**Justification** : Correctif (bogue d'affichage, aucune fonction nouvelle ; repart de 0.228 d'une autre session en parallèle) ; Add-ins non levé ; plus haut non levé. Demande : « Une partie du bouton Slice s'affiche sur l'espace Accueil ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.40.221 — 2026-11-27

Correctif : passage au contrat 14 du moteur (demande R-044, qui remplace R-043 ; couvre aussi R-041 et R-042). `APEX_CONTRACT_VERSION` 13 → 14 dans `engineContract.ts` ; schéma copié et types régénérés par `schema:sync` (nouveau `field_solver.planar.conform.flush_tolerance`, `level_spread` supprimé). Aucun code d'interface n'utilisait `level_spread`. Sans ce passage, chaque tranchage était refusé (code 2).

**Justification** : Correctif (mise en conformité avec le contrat du moteur, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Fermer R044 après avoir fait le nécessaire ». `apex/VERSION` monté dans le même mouvement.

## alpha-0.2.3.1.9.3.39.221 — 2026-11-26

Correctif : chute de FPS en Prévisualisation. (1) Suréchantillonnage ramené de 2× (1,5× sur écran dense) à 1,25× (1× sur écran dense) et MSAA du pipeline ramené de ×8 à ×4 pendant l'espace (rétabli à ×8 en sortie) — `viewportGcode.ts`. (2) Capture floutée du tracé enfoui (`gcodeBlurRT`) : demi-résolution, sans MSAA, noyaux de flou réduits d'autant, et rendue seulement quand elle peut contenir quelque chose (vue du dessous, ou tracé sous le plateau) — `viewportPlate.ts`, politique testée dans `gcodeBlurPolicy.ts`. Gain non mesuré (pas d'essai dans Electron) ; qualité des arêtes à vérifier à l'écran.

**Justification** : Correctif (performance, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Lance les corrections 1 à 2 » (diagnostic de la chute de FPS en Prévisualisation). `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.38.221 — 2026-11-26

Correctif : les sous-menus du menu contextuel du viewport (« Ajouter une primitive », « Ajouter des modèles pratiques ») n'avaient plus de fenêtre (fond de verre) : la règle `.submenu` avait été supprimée par erreur de `ViewportContextMenu.module.scss` lors de la refonte de l'animation (version .34). Règle rétablie à l'identique. Non vérifié à l'écran.

**Justification** : Correctif (régression, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « les sous menus n'apparaissent plus dans des fenêtres ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.37.221 — 2026-11-26

Correctif : menu contextuel du viewport : au départ, les deux séparateurs du groupe « Ajouter… » étaient présents et espacés (marges de 5 px chacune). Ils sont maintenant superposés (une seule barre, marges ramenées à 0 / −1 px) et s'écartent avec l'extension du menu (`ViewportContextMenu.module.scss`). Non vérifié à l'écran.

**Justification** : Correctif (bug d'animation, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Les barres sont présentes et espacées au départ, elles ne devraient pas l'être ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.36.221 — 2026-11-26

Correctif : (1) bascule Préparation ↔ Prévisualisation (dans les deux sens) sans animation d'interface : sous le rideau, plus de mitose/fusion de la pilule, de fondus ni de glissements ; tout se pose d'un coup (`utils/instantSwitch.ts` : Framer Motion en `skipAnimations`, animations/transitions CSS à 0 s hors rideau dans `globals.css`, morphs de verre court-circuités dans `categoriesPreviewState.ts`, `apex-entering-preview` plus émis depuis Préparation). Le rideau garde ses animations ; le placement et la réorganisation des éléments ont lieu normalement. Modélisation inchangée. (2) Menu contextuel du viewport : les séparateurs apparaissent avec le texte (plus de délai propre), le groupe « Ajouter… » n'a plus d'espace vide au départ : le menu s'étend ensuite pour déployer les deux entrées. Non vérifié à l'écran ; l'emplacement du menu près du bord bas est calculé sur sa hauteur de départ.

**Justification** : Correctif (retrait/retouche d'animations, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demandes : supprimer les animations superflues au switch Préparation/Prévisualisation ; étendre le dropdown avec les barres de séparation sans espace initial et sans délai des barres. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.35.221 — 2026-11-26

Aucun changement de code : vérification du rideau de transition entre espaces. Testé en Chrome headless (Préparation → Prévisualisation, Modélisation, Dev, Paramètres, et touche Tab) et dans Electron réel (serveur de dev, CDP, captures d'écran en continu) : le flou, le balayage des tuiles depuis le coin haut-droit, le voile plein écran puis le dévoilement apparaissent à chaque fois ; aucune erreur de page. Le rideau n'a pas pu être reproduit comme absent.

**Justification** : Correctif (le niveau minimal exigé à chaque message, aucun code modifié) ; Add-ins non levé ; plus haut non levé. Demande : « Visionne la transition du rideau entre les espaces : le rideau n'apparaît plus ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.34.221 — 2026-11-26

Correctif : nouvelle séquence d'apparition du menu contextuel du viewport (`ViewportContextMenu`) : (1) le fond glisse et se fond de gauche à droite (pseudo-élément `::before`) ; (2) tout le texte apparaît d'un coup, de droite à gauche, sauf le groupe « Ajouter… » laissé vide ; (3) les deux séparateurs de ce groupe apparaissent superposés au milieu du vide puis s'écartent ; (4) les deux entrées « Ajouter… » apparaissent. Le groupe est enveloppé dans `.group` ; la cascade commune `dropdown.cascade` n'y est plus utilisée. Les autres menus ne changent pas. Non vérifié à l'écran ; la distance de départ des séparateurs suppose des entrées de 26 px.

**Justification** : Correctif (retouche d'une animation existante, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : réviser la séquence d'affichage du dropdown en trois étapes (fond, texte, séparateurs puis « Ajouter… »). `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.33.221 — 2026-11-26

Correctif : le flou d'arrière-plan de `ModelStatusBox` (repli sans verre WebGL compris) et d'`AmsBox` passe de 4 px à 16 px, comme « Réglages Apex ». Non vérifié à l'écran.

**Justification** : Correctif (ajustement de style, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Aligner aussi le flou à 16px comme Réglages Apex ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.32.221 — 2026-11-26

Correctif : le fond des panneaux de modèle (`ModelStatusBox`) et de l'AMS (`AmsBox`) passe de 0,25 à 0,5 d'opacité, comme le panneau « Réglages Apex » (`rgba(10, 15, 26, 0.5)`), y compris le repli sans verre WebGL. Seule l'opacité change, pas le flou ni la teinte. Non vérifié à l'écran.

**Justification** : Correctif (ajustement de style, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Ajuster le niveau d'opacité de ces deux panneaux pour matcher celui du panneau Réglages Apex ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.31.221 — 2026-11-26

Correctif : suppression de la pastille de statut du plateau (nom du fichier, dimensions, « Prêt à trancher ») en bas à droite de `Index.tsx`, avec son état, ses événements et ses imports devenus inutiles. Niveau Correctif : retrait d'un élément, aucun ajout de fonction ; Add-ins et au-dessus non relevés. Demande : « Supprimer cette pilule ». Type-check OK, tests non lancés.

## alpha-0.2.3.1.9.3.30.221 — 2026-11-26

Correctif : la touche Tab parcourait tous les onglets d'espace (Préparation, Prévisualisation, Paramètres, Dev, Algorithme). Elle alterne désormais uniquement entre Préparation et Prévisualisation (Maj+Tab de même) ; depuis un autre espace, elle ramène à Préparation (`spaceTabCycle.ts`, `useTabKeySwitch.ts`, test mis à jour). Tests non lancés.

**Justification** : Correctif (comportement erroné d'un raccourci, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « La touche Tab ne doit switcher qu'entre Préparation et prévisualisation ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.30.221 — 2026-11-26

Correctif : la pastille de statut du plateau affichait « Ready to slice » (anglais) ; elle affiche maintenant « Prêt à trancher » en Préparation et « Prêt pour l’export » en Prévisualisation (`ModelStatusPill`, `Index.tsx`). Non vérifié à l'écran.

**Justification** : Correctif (texte d'interface, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : remplacer « Ready to slice » par « Prêt à trancher » (Préparation) et « Prêt pour l’export » (Prévisualisation). `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.29.221 — 2026-11-26

Correctif : la grille se voyait à travers une partie des boutons d'action du plateau et hachurait leurs contours. Cause probable : les traits de la grille portent un décalage de profondeur (`zOffset -4`) qui l'emporte sur le verre, posé juste au-dessus du sol. Les boutons, leurs contours et leurs icônes passent dans le groupe de rendu 2, dont la profondeur est effacée avant le dessin (`PLATE_ACTION_RENDER_GROUP`, `viewportPlateActions.ts`) : ils sont dessinés par-dessus la grille. Contrepartie : un modèle ne peut plus les masquer (ils sont hors du plateau). Non vérifié à l'écran.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « On voit la grille à travers une partie des boutons, ce qui hachure les contours, corriger ceci ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.29.221 — 2026-11-26

Correctif, cette fois **testé dans l'app** (dev server, Chrome headless + Playwright, événement `apex-set-camera-custom`, captures de beta 1,3 à 2,0). Constat : sous le plateau à angle rasant, les axes X et Y restaient nets car le depth-test contre le disque (écart de 0,1 mm) ne les cache pas de façon fiable. Désormais X et Y (posés sur le verre) ne sont tracés nets que caméra au-dessus du plateau ; l'axe vertical, qui dépasse du verre, reste toujours net (le depth-test le coupe correctement) ; la copie floutée de tous les axes n'entre dans la capture que caméra sous le plateau (`setupCapturedInBlur`, `viewportPlate.ts`). Vérifié sur captures : dessus net sans halo, dessous flou, axe vertical net au-dessus de l'horizon.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « certaines fois les axes apparaissent sous le plateau, d'autres ils disparaissent complètement… tu ne veux pas mener toi-même des tests ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.28.221 — 2026-11-26

Correctif : depuis .26, les axes nets disparaissaient entièrement quand la caméra passait sous le plateau (masqués dans l'image principale, y compris la part de l'axe vertical qui dépasse du verre). Ils sont de nouveau toujours tracés nets, le depth-test contre le disque ne laissant voir que ce que le verre ne couvre pas ; la copie floutée n'est ajoutée à la capture que caméra sous le plateau (`setupCapturedInBlur`, `viewportPlate.ts`). Le flou vu juste avant la bascule (deuxième capture) venait de ce même masquage : à vérifier à l'écran, la cause exacte n'est pas confirmée.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : axes conventionnels qui disparaissent sous le plateau, flou avant la bascule. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.27.221 — 2026-11-26

Correctif : le test « caméra au-dessus / au-dessous du plateau » qui bascule les axes entre net et flou comparait la hauteur monde de la caméra à `glassDisc.position.y` (0,1, repère local de `volumeRoot`) au lieu de la surface réelle du plateau (`PLATE_SURFACE_Y` = HEIGHT/2 + 0,1). Sous le plateau mais au-dessus de 0,1, les axes restaient donc nets. Corrigé dans `setupCapturedInBlur` (`viewportPlate.ts`). Non vérifié à l'écran.

**Justification** : Correctif (bug de repère, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Ils ne se floutent pas tant que ceux de dessus ne sont pas tous derrière. Corriger ce problème ? ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.26.221 — 2026-11-26

Correctif : vus du dessous, X et Y restaient nets malgré .25. Au lieu de compter sur le depth-test contre le disque, les axes sont désormais masqués dans l'image principale quand la caméra est sous le plateau et ne sont rendus que dans la capture floutée (`setupCapturedInBlur`, `viewportPlate.ts`) ; vus du dessus, l'inverse. Non vérifié à l'écran.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « toujours pas ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.25.221 — 2026-11-26

Correctif : vus du dessous, les axes X et Y apparaissaient nets (l'axe vertical, flou, était correct). Le décalage de profondeur par défaut (`zOffset -4`) les faisait passer devant le disque de verre, qui ne les cachait plus. Retour à `zOffset: 0` et axes relevés à y = 0,2 (`viewportPlate.ts`) : le disque les occulte vus du dessous, seule leur copie floutée reste visible. Non vérifié à l'écran.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « les axes X et Y apparaissent non floutés ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.24.221 — 2026-11-26

Correctif : vus du dessous du disque de verre, les 3 axes réapparaissent floutés comme le reste. Les axes (désormais au-dessus du disque, nets) sont retirés de la capture floutée `blurRT` seulement quand la caméra est au-dessus du plateau (`setupCapturedInBlur`, `viewportPlate.ts`) : pas de halo vu du dessus, flou vu du dessous. Non vérifié à l'écran.

**Justification** : Correctif (régression de rendu introduite en .22/.23, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « par le dessous du disque de verre, on devrait voir les 3 axes, floutés comme le reste ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.23.221 — 2026-11-26

Correctif : axes X et Y du plateau crénelés et plus fins. Ils étaient posés sous le disque de verre (y = 0,08 < 0,1) et ne se voyaient que par morceaux au travers (z-fighting), l'aspect épais venant de la copie floutée retirée en .22. Ils sont maintenant au-dessus du disque (y = 0,13, `viewportPlate.ts`), avec le décalage de profondeur par défaut ; le bord adouci du shader `screenLine` fait l'anticrénelage. Non vérifié à l'écran.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Crénelage sur les axes X et Y ; ils semblent également moins épais ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.22.221 — 2026-11-26

Correctif : le glow externe des axes du plateau est retiré. Il venait de la copie floutée des axes (`originAxis*`) capturée dans `blurRT` pour le verre dépoli ; ils sont exclus de cette capture (`capturedInBlur`, `viewportPlate.ts`). Non vérifié à l'écran.

**Justification** : Correctif (retouche de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Retirer le glow externe sur les axes du plateau ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.21.221 — 2026-11-26

Correctif : au premier survol d'un bouton de la rangée d'actions du plateau, le bouton devenait brièvement transparent. Cause probable : le matériau de survol (`plateActionHoverMat`, un `ShaderMaterial`) n'était compilé qu'à ce moment-là, et Babylon n'affiche pas un maillage dont le shader n'est pas prêt. Il est maintenant compilé dès la création des boutons (`forceCompilationAsync`, `viewportPlateActions.ts`). Non vérifié à l'écran, et sans test automatisé (rendu WebGL) : à confirmer par vous.

**Justification** : Correctif (bug de rendu, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : « Quand on survole un de ces boutons, il devient brièvement transparent, corriger ceci ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.20.221 — 2026-11-26

Correctif : icônes de la rangée d'actions du plateau portées à 22 mm (`PLATE_ACTION_ICON_MM` 19 → 22, `viewportPlateActions.ts`). Non vérifié à l'écran.

**Justification** : Correctif (retouche de dimension) ; Add-ins non levé ; plus haut non levé. Demande : « passer à 22 », interprété comme la taille des icônes. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.19.221 — 2026-11-26

Correctif : erreur de syntaxe introduite par 9.3.18 dans `AmsBox.tsx` : le commentaire `//` placé au milieu de la ligne `METRICS` en avalait la fin (`pad`, `maxSize`, `gapRatio`, `};`). Le commentaire passe sur sa propre ligne au-dessus. Largeur de l'AMS inchangée (293 px).

**Justification** : Correctif (correction d'un bug de ma modification précédente, aucune fonction nouvelle) ; Add-ins non levé ; plus haut non levé. Demande : capture de l'erreur Vite « Unexpected token `interface` » dans `AmsBox.tsx`. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.18.221 — 2026-11-26

Correctif : l'AMS replié a la même largeur que l'arborescence des modèles, **293 px** au lieu de 240 (`METRICS.caseW`, `AmsBox.tsx`) ; l'emplacement (`AmsCard`) faisait déjà 293 px. Les bobines peuvent donc être un peu plus grandes (taille calculée depuis la largeur, plafonnée à 52 px). Non vérifié à l'écran.

**Justification** : Correctif (retouche de dimension, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Faire en sorte que l'AMS ait la même largeur que l'arborescence ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.17.221 — 2026-11-26

Correctif : la hauteur minimale du panneau des modèles (`.toolbar`, `ModelStatusBox.module.scss`) passe de 280 à **200 px** (le maximum reste 360 px). Non vérifié à l'écran.

**Justification** : Correctif (retouche de dimensions, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « minimum de 200px ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.16.221 — 2026-11-26

Correctif : le panneau des modèles (`.toolbar` de `ModelStatusBox.module.scss`) passe de 120–280 px à **280–360 px** de haut (`min-height` 280, `max-height` 360). La demande disait « 280-3600 px » : « 3600 » lu comme 360 (faute de frappe probable). Non vérifié à l'écran.

**Justification** : Correctif (retouche de dimensions, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Agrandir le panneau des modèles à 280-3600 px de haut ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.15.221 — 2026-11-26

Correctif : les espacements de la colonne de gauche (barre de fichiers → arborescence des modèles → AMS → pilule) valent tous **8 px** au lieu de 12 (`.container` de `ModelStatusBox.module.scss` : `top` 80 → 76, `gap` 12 → 8 ; `MODEL_TREE_TOP` 80 → 76 et `MODEL_TREE_PILL_GAP` 12 → 8 dans `spaceMorphGeometry.ts`). La hauteur de l'arborescence (120–280 px) n'est pas encore modifiée. Non vérifié à l'écran.

**Justification** : Correctif (retouche d'espacement, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Réduire les espacements pour qu'ils aient la même taille et pour pouvoir agrandir le panneau des modèles ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.14.221 — 2026-11-26

Correctif : l'espace entre le bas de la pilule des catégories et la première section du panneau de réglages passe d'environ 28 à 12 px (`.fusionMenuContent`, `padding-top` 49 → 33 px, `CategoriesSidebar.module.scss`). Non vérifié à l'écran.

**Justification** : Correctif (retouche d'espacement, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Réduire cet espace ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.13.221 — 2026-11-26

Correctif : la pilule des catégories retrouve une ombre portée, limitée à sa moitié haute (`.leftSidebarContainer::before` avec `clip-path`, `CategoriesSidebar.module.scss`) : elle tombe sur l'espace 3D et pas sur le panneau de réglages, qui commence au centre de la pilule. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Appliquer une ombre à la pilule, mais seulement par dessus l'espace 3d, pas par dessus le panneau ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.12.221 — 2026-11-26

Correctif : les boutons de la rangée d'actions du plateau (arc autour du plateau) sont plus larges dans le sens radial (`PLATE_ACTION_WIDTH` 20 → 30 mm) et leurs icônes plus grandes (`PLATE_ACTION_ICON_MM` 12 → 19 mm) (`viewportPlateActions.ts`). Non vérifié à l'écran.

**Justification** : Correctif (retouche de dimensions, pas de nouvelle fonction) ; Add-ins non levé (aucun bouton ajouté) ; plus haut non levé. Demande : « rendre les boutons plus larges pour améliorer la taille des icônes dedans ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.11.221 — 2026-11-26

Correctif : la couleur de la pilule des catégories (`.categoriesToolbar`) passe de `#32363c` à `#181c23`. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style) ; Add-ins non levé ; plus haut non levé. Demande : le message « 181c23 », interprété comme la nouvelle couleur de la pilule, comme les précédents. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.10.221 — 2026-11-26

Correctif : la couleur de la pilule des catégories (`.categoriesToolbar`) passe de `#46494f` à `#32363c`. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style) ; Add-ins non levé ; plus haut non levé. Demande : le message « 32363c », interprété comme la nouvelle couleur de la pilule, comme le précédent. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.9.221 — 2026-11-26

Correctif : la couleur de la pilule des catégories (`.categoriesToolbar`) passe de `#292d36` à `#46494f`. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style) ; Add-ins non levé ; plus haut non levé. Demande : le message « 46494f », interprété comme la nouvelle couleur de la pilule (message ambigu). `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.8.221 — 2026-11-26

Correctif : la pilule des catégories (`.categoriesToolbar`, `CategoriesSidebar.module.scss`) perd son ombre portée et son flou, et prend la couleur pleine `#292d36`. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Retirer l'ombre portée et rendre la pilule de couleur 292d36 ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.7.221 — 2026-11-26

Correctif : le panneau de réglages de gauche (`.fusionMenuContainer`) remonte de 266 à 233 px (centre de la pilule des catégories) : la moitié basse de la pilule le recouvre, avec l'ombre portée de la pilule (`z-index` de la pilule 1000 → 1002). Le contenu garde sa place (`padding-top` 16 → 49 px), le décalage suit l'arborescence des modèles (`CategoriesPanels.tsx`), et `MENU_OFFSET_Y` (forme du morphing) passe de 54 à 21 pour rester aligné. Non vérifié à l'écran, morphings Prévisualisation / Modélisation non essayés.

**Justification** : Correctif (retouche de mise en page, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : étendre ce panneau vers le haut pour que 50 % de la pilule soit par-dessus, avec ombre portée. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.6.221 — 2026-11-26

Correctif : le rectangle de verre de l'AMS (`.ams`, `AmsBox.module.scss`) passe à **8 px** d'arrondi (16 → 8 px). Aucun glow externe orange n'existe sur l'AMS (seul le halo rouge de la poubelle, `.trashNear`, qui n'est pas un surlignage), donc rien à supprimer. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Même chose pour l'AMS ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.5.221 — 2026-11-26

Correctif : suppression du glow externe (`box-shadow` orange) du surlignage du sélecteur 3 / 5 axes (`.activeIndicator`, `AxisSidebar.module.scss`). Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Supprimer le glow externe du surlignage du sélecteur ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.4.221 — 2026-11-26

Correctif : le sélecteur 3 / 5 axes (`AxisSidebar`) passe à **8 px** d'arrondi : barre 16 → 8 px, surlignage orange (`.activeIndicator`) 10 → 8 px, boutons (zone de survol) 10 → 8 px. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Même chose pour le sélecteur 3/5 axes et son surlignage ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.3.221 — 2026-11-26

Correctif : l'arrondi des coins de l'arborescence des modèles, du panneau de paramètres de gauche, du ViewCube et de Réglages Apex est fixé à **8 px** partout (au lieu de 7 / 5 px). Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé ; plus haut non levé. Demande : « Changer pour 8px partout ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.2.221 — 2026-11-26

Correctif : arrondi des coins divisé par 3 pour l'arborescence des modèles (`ModelStatusBox` 22 → 7 px), le panneau de paramètres de gauche (`CategoriesSidebar` : coins droits, contenu et sélecteur Global / Par objet, 16 → 5 px), le ViewCube (`GlassPanel radius` 16 → 5, boutons haut et bas) et Réglages Apex (`EngineSettingsPanel` 20 → 7 px). Non vérifié à l'écran.

**Justification** : Correctif (retouche de style, aucun nouvel élément) ; Add-ins non levé (aucun bouton ni réglage) ; plus haut non levé. Demande : diviser par 3 l'arrondi des coins des menus entourés en rouge et de Réglages Apex. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.3.1.221 — 2026-11-26

Correctif : l'interface passe au **contrat 13** du moteur (`APEX_CONTRACT_VERSION = 13`, `pnpm schema:sync` avec `APEX_ENGINE_DIR` ; schéma et types régénérés : `layers.align_levels`, `field_solver.planar.conform.flat_min_width` et `level_spread`, ainsi que les champs des contrats 11 et 12). Demandes R-041, R-042 et R-043 fermées dans `apex/integration/REQUESTS.md`. `pnpm schema:verify` et `pnpm test` passent ; `pnpm typecheck` signale deux erreurs préexistantes dans `positionGizmoDrag.test.ts` (travaux en cours, sans rapport). Tranchage non essayé avec le moteur.

**Justification** : Correctif (alignement de contrat, aucune fonction nouvelle) ; Add-ins non levé (aucun bouton ni réglage exposé, les nouveaux champs ne sont pas dans l'éditeur) ; plus haut non levé. Demande : « Résoudre et fermer R-041 à 43 ». `apex/VERSION` et `VERSIONS.md` mis à jour dans le clone du dépôt `apex` (non poussé).

## alpha-0.2.3.1.9.2.9.221 — 2026-11-26

Correctif : le statut du splash (`electron/main.cjs`) « Préparation de l'interface… » devient « Préparation de l'interface. Ceci peut prendre plusieurs minutes. ». Non vérifié à l'écran.

**Justification** : Correctif (changement de texte, aucun nouvel élément) ; Add-ins non levé. Demande : remplacer ce texte du splash. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.8.221 — 2026-11-26

Correctif : le message d'étape sans réponse du système de calcul (`STALLED_STEP_MESSAGE`, `slowStep.ts`) remplace sa dernière phrase par « Une divergence du solveur ou un plantage de l'algorithme a pu entraîner l'arrêt du traitement. » (l'ancienne suggérait d'améliorer l'ordinateur ou de réparer le maillage). Le test compare à la constante, il n'a pas besoin de changer. Non vérifié à l'écran.

**Justification** : Correctif (changement de texte, aucun nouvel élément) ; Add-ins non levé. Demande : remplacer la dernière phrase de ce message. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.7.221 — 2026-11-25

Correctif : l'avis Bambu Lab (`PrinterConfigSidebar.tsx`) commence par « L'écosystème *propriétaire fermé* Bambu Lab n'est pas encore supporté. », « propriétaire fermé » en italique (`<em>`). Non vérifié à l'écran.

**Justification** : Correctif (changement de texte, aucun nouvel élément) ; Add-ins non levé. Demande : ajouter « propriétaire fermé » en italique au début du message. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.6.221 — 2026-11-25

Correctif : dans l'avis Bambu Lab (`PrinterConfigSidebar.tsx`), « imprimantes tierces » devient « imprimantes de cette marque ». Non vérifié à l'écran.

**Justification** : Correctif (changement de texte, aucun nouvel élément) ; Add-ins non levé. Demande : remplacer « tierces » par « de cette marque ». `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.5.221 — 2026-11-25

Correctif : l'avis du menu imprimantes pour Bambu Lab (`PrinterConfigSidebar.tsx`) devient « L'écosystème Bambu Lab n'est pas encore supporté. Nous travaillons à ne pas rendre compatible Apex avec les imprimantes tierces. », avec « ne pas » barré d'une croix rouge tracée au stylo à la main (`.noticeStruck`, `PrinterConfigSidebar.module.scss` : deux traits inégaux en angle, épaisseur et longueur, qui dépassent du mot ; la rature « crayon » puis la croix parfaite en dégradés ont été écartées à la demande de l'utilisateur). Le titre est inchangé ; l'ancien style « écriture kitsch » (inutilisé) est retiré. Non vérifié à l'écran.

**Justification** : Correctif (changement de texte et de style d'un avis existant, aucun nouvel élément) ; Add-ins non levé. Demande : remplacer le message avec « ne pas » barré au crayon rouge. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.4.221 — 2026-11-25

Correctif : les deux bandes (joues) des côtés de la bobine sont toujours gris `#474951`, en toute position (AMS, en vol, fiche, panneau de tous les filaments) et quel que soit le profil. Les variantes translucide, opaque et orange « profil modifié » sont supprimées (`AmsSpool.tsx`), y compris la règle CSS qui les changeait quand la bobine est tenue (`.held`, `AmsBox.module.scss`), ainsi que les props `edited` et `solid` devenues inutiles ; le profil modifié reste signalé par l'icône « personne » et le badge. Type-check et lint passés ; non vérifié à l'écran.

**Justification** : Correctif (couleur imposée, simplification, aucun nouvel élément) ; Add-ins non levé. Demande : joues toujours 474951. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.3.221 — 2026-11-25

Correctif : quand la bobine rentre dans l'AMS, son ombre portée disparaissait d'un coup et le nom du matériau apparaissait d'un coup. La copie volante (`SpoolFlight.tsx`) fait maintenant évoluer l'ombre (`spoolShadow.ts`) et l'opacité du texte (`amsLabelColor.ts` pour sa couleur) tout au long du vol : au retour l'ombre s'estompe et le texte apparaît, à l'ouverture l'inverse. Les joues, elles, passent encore de grises opaques à translucides à l'arrivée dans l'AMS. Type-check et lint passés ; non vérifié à l'écran.

**Justification** : Correctif (défaut d'animation) ; Add-ins non levé : aucun nouvel élément. Demande : adoucir la disparition de l'ombre et l'apparition du texte. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.2.221 — 2026-11-25

Correctif : la fenêtre de la fiche « sautait » de quelques pixels vers le bas en fin d'animation. Cause probable : les lignes d'information glissent depuis la droite et débordent de la zone défilante, ce qui fait apparaître un ascenseur horizontal pendant l'animation ; sa hauteur disparaît à la fin et la fenêtre (centrée) se recentre. `overflow-x: hidden` et ascenseur de hauteur nulle sur `.sheetBody` (`AmsOverlays.module.scss`). Non vérifié à l'écran.

**Justification** : Correctif (bug) ; Add-ins non levé. Demande : corriger le saut de la fenêtre. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.9.2.1.221 — 2026-11-25

Contrat moteur 12 : `APEX_CONTRACT_VERSION = 12` et schéma resynchronisé (`pnpm schema:sync`, nouveaux champs : `height_clamp` par défaut, `toolpath2d.solid_line_resample`, `planar_sections.surface_levels.complete` et ses bornes, `skin.conform_clearance`). Sans cela, le moteur (contrats 11 et 12 publiés) refusait chaque tranchage (code 2). Demandes R-034 à R-040 fermées dans `apex` (contrats 5 à 10 faits dans les versions précédentes, contrats 11 et 12 sans demande propre). Aucun nouveau réglage ni texte d'aide (`schema:verify` passe, 387 tests passent ; `pnpm typecheck` signale des erreurs déjà présentes dans `positionGizmoDrag.test.ts`, non liées). Non vérifié par un tranchage réel.

**Justification** : niveau Correctif levé (au-dessus du 1.9.2.0 du moteur), car il s'agit d'un alignement de contrat sans fonction nouvelle ; Add-ins et au-dessus non levés : aucun élément d'interface ajouté. Demande de l'utilisateur : « Compléter R-035 à 040 », puis « Les deux » (passer au contrat 12 et fermer les demandes dans `apex`).

## alpha-0.2.3.1.8.13.2.221 — 2026-11-25

Correctif : à l'arrivée sur la fiche, la bobine « se téléportait » de quelques pixels vers le bas. Cause probable : l'arrivée du vol était mesurée une seule fois, au montage ; la mise en page de la fiche (centrage vertical) bouge ensuite de quelques pixels. Le vol (`SpoolFlight.tsx`) relit maintenant son rectangle d'arrivée à chaque image (aussi pour le retour vers l'AMS) et se pose sur la position réelle. Type-check et lint passés ; non vérifié à l'écran.

**Justification** : Correctif (bug, aucune nouvelle fonction) ; Add-ins non levé. Demande : corriger le saut de la bobine à l'arrivée sur la carte. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.13.1.221 — 2026-11-25

Correctif : après son retour dans l'AMS, la bobine disparaissait (emplacement resté vide). Cause : la copie volante du retour était rendue à l'intérieur du fond de dialogue (`ApexDialogBackdrop`), qui démonte son contenu après 0,4 s, avant la fin du vol (0,5 s) ; l'arrivée du vol, qui ferme la fiche et réaffiche l'emplacement, n'avait donc jamais lieu. Les vols sont maintenant rendus hors du fond (`FilamentSheet.tsx`, fichier reformaté par Prettier car touché). Type-check passé ; non vérifié à l'écran (extension Chrome non connectée).

**Justification** : Correctif (bug, aucune nouvelle fonction) ; Add-ins non levé. Demande : corriger la disparition de la bobine après son retour. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.13.0.221 — 2026-11-25

Add-ins : (1) le fond de la fiche du filament est celui des boîtes de dialogue (`AmsBackdrop.tsx` niveau 2 → `ApexDialogBackdrop`) : flou global léger sans voile de couleur, puis carte de fenêtre au flou propre (12 px, voile 25 %, ombre profonde), qui se résorbent à la fermeture. (2) La fenêtre et le vol de la bobine partent ensemble et s'achèvent ensemble (0,5 s) ; les lignes en cascade démarrent aussitôt (12 ms d'écart). (3) Joues de la bobine de la fiche grises et opaques (`solid`, `AmsSpool.tsx`) au lieu de translucides, et ombre portée renforcée sur la bobine et sa copie volante. Type-check et lint passés ; non vérifié à l'écran.

**Justification** : Add-ins (styles et animations, aucun bug) ; Mineur non levé : pas de nouvelle fonction. Demandes : fond de dialogue standard pour la fiche ; bobine et fenêtre simultanées ; ombres portées et côtés gris. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.12.0.221 — 2026-11-25

Add-ins : (1) la fiche du filament apparaît en glissant vers la gauche en fondu (et repart vers la droite à la fermeture), ses lignes d'information arrivent en cascade, chacune glissant vers la gauche en fondu, et repartent en cascade vers la droite à la fermeture (`ROW_VARIANTS`, `FilamentSheet.tsx`). (2) Ombre portée sur la bobine de la fiche et sur sa copie volante (`SPOOL_SHADOW`, `SpoolFlight.tsx`), pour ne pas apparaître d'un coup à l'arrivée. Interprétation : « glissement-fadeout vers la droite » appliqué au départ des informations (fermeture) ; à l'apparition elles glissent vers la gauche. Type-check passé ; non vérifié à l'écran.

**Justification** : Add-ins (nouvelles animations et ombre, pas de bug corrigé) ; Mineur non levé : pas de nouvelle fonction. Demandes : fenêtre en glissement-fondu vers la gauche et informations en cascade ; ombre portée à la bobine. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.11.0.221 — 2026-11-25

Add-ins : suite du vol de la bobine. L'emplacement de la bobine dans l'AMS reste vide tant que sa fiche est ouverte (`hiddenId` → `AmsSlot`), et à la fermeture (croix, Échap ou clic hors de la fiche) la fiche s'estompe puis la bobine redevient sa copie volante, rapetisse et regagne la taille et la place exactes de son emplacement (`backRect`, `FilamentSheet.tsx`). La copie volante a son propre calque (`SpoolFlight.tsx`), pour ne pas s'estomper avec le fond flouté. Type-check passé ; non vérifié à l'écran.

**Justification** : Add-ins (nouveau comportement visuel d'un élément récent) ; Correctif non retenu : ce n'est pas un bug ; Mineur non levé : pas de nouvelle fonction. Demande : emplacement de la bobine vide pendant la fenêtre, retour à la taille et à la place d'origine à la fermeture. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.10.0.221 — 2026-11-25

Add-ins : au double-clic sur une bobine de l'AMS, une copie de la bobine s'agrandit et vole jusqu'à sa place dans la fiche du filament (`SpoolFlight.tsx`), puis la fenêtre apparaît en fondu. Sur la fiche, la bobine est deux fois plus grande (96 × 176 px) et dépasse du coin haut gauche de la fenêtre (zone défilante `sheetBody` séparée de la bobine pour ne pas la rogner). Depuis le panneau de tous les filaments, la fiche s'ouvre comme avant, sans vol. Type-check passé ; non vérifié à l'écran.

**Justification** : Add-ins (nouvelle animation et nouvel élément visuel, aucun changement de contrat) ; Correctif remis à 0 ; Mineur non levé : pas de nouvelle fonction. Demande : agrandir et déplacer la bobine avant d'ouvrir la fenêtre, bobine deux fois plus grande et dépassant. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.9.4.221 — 2026-11-25

Correctif : l'ouverture du menu de sélection d'imprimante ne ferme plus le menu du bas (Qualité, Solidité, Vitesse…) : `Index.tsx` ne remet plus la catégorie à `null` et ne ferme plus le menu imprimante au choix d'une catégorie. Le bandeau et les colonnes du menu (`PrinterConfigSidebar.module.scss`) descendent de 56 px (top 76 / 132) pour ne plus passer sous la barre de fichiers, devenue plus large. Non vérifié à l'écran.

**Justification** : Correctif (bug, aucune fonction nouvelle) ; Add-ins non levé : aucun nouvel élément. Demande : corriger la superposition et la fermeture du menu du bas.

## alpha-0.2.3.1.8.9.3.221 — 2026-11-25

Correctif : le nom de l'imprimante dans la barre de fichiers (`FileSidebar.module.scss`) passe en violet (`#a78bfa`, la couleur du bouton Configuration), au lieu du blanc. Non vérifié à l'écran.

**Justification** : Correctif (couleur d'un élément ajouté à la version précédente, non conforme à la demande) ; Add-ins non levé : aucun nouvel élément. Demande : afficher le nom en violet.

## alpha-0.2.3.1.8.9.2.221 — 2026-11-25

Correctif : le soulignement orange du bouton « Découper le plateau » (shader `liquidGlass.ts`) laissait ~1 px d'orange sur tout le contour de la pilule, à cause du lissage anticrénelé là où l'épaisseur du croissant est nulle. Il est maintenant éteint selon la normale (`smoothstep` sur `-normal.y`) et s'arrête à sa fin. Non vérifié à l'écran.

**Justification** : Correctif (bug visuel, aucune nouvelle fonction) ; Add-ins non levé. Demande : le liseré orange ne doit pas faire tout le contour. `apex/VERSION` et `VERSIONS.md` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.9.2.221 — 2026-11-25

Correctif : l'ouverture de la fiche du profil d'une bobine de l'AMS (`AmsSlot.tsx`) se fait au double-clic au lieu du clic, comme l'annonce déjà son tooltip (« Cliquer deux fois pour consulter et éditer le profil filament »). Non vérifié à l'écran.

**Justification** : Correctif (comportement aligné sur le texte, aucun nouvel élément) ; Add-ins non levé. Demande : l'action du clic actuel au double-clic. `apex/VERSION` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.9.1.221 — 2026-11-25

Correctif : sur la zone non documentée de l'AMS (fond, espaces entre bobines), le tooltip de bas d'écran affiche « Sélectionnez les filaments utilisés par votre imprimante 3D et modifiez leurs paramètres. » (`data-apex-tooltip` sur `AmsBox`, texte dans `amsTooltips.ts`). Les éléments documentés (bobine, « + », partie basse) gardent leur texte. Non vérifié à l'écran.

**Justification** : Correctif (texte manquant sur une zone, aucun nouvel élément) ; Add-ins non levé. Demande : fixer le tooltip de la zone non documentée de l'AMS. `apex/VERSION` et `VERSIONS.md` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.9.0.221 — 2026-11-25

Add-ins : la barre de fichiers (`FileSidebar.tsx`) affiche le nom de l'imprimante sélectionnée à côté de l'icône imprimante (le bouton s'élargit, nom tronqué avec points de suspension au-delà de 200 px). Non vérifié à l'écran.

**Justification** : Add-ins (nouvel élément affiché dans la barre) ; Correctif remis à 0 (niveau inférieur) ; Mineur non levé : pas de changement de comportement. Demande : afficher le nom de l'imprimante actuelle à côté de l'icône. `apex/VERSION` et `VERSIONS.md` non mis à jour : dépôt `apex` introuvable en local.

## alpha-0.2.3.1.8.8.6.221 — 2026-11-25

Correctif : erreur de compilation Vite « Expected a semicolon » dans `liquidGlass.ts` : un commentaire GLSL contenait des accents graves (`inset 0 -3px 0`) à l'intérieur d'un gabarit de chaîne JS, ce qui fermait la chaîne. Remplacés par des guillemets français.

**Justification** : Correctif (bug de syntaxe, aucune nouvelle fonction) ; Add-ins non levé. Demande : corriger l'erreur affichée par Vite.

## alpha-0.2.3.1.8.8.5.221 — 2026-11-25

Correctif : à l'import d'un modèle, la ligne de l'arborescence (`ModelStatusBox.tsx`) et la pastille de statut en bas à droite (`Index.tsx`) apparaissaient d'un coup. La ligne s'ouvre maintenant en 0,45 s avec son contenu en fondu glissé ; la pastille s'élargit en douceur (`layout`) et ses informations (nom, dimensions, « Ready to slice ») arrivent en fondu échelonné. Type-check non lancé, non vérifié à l'écran.

**Justification** : Correctif (apparition brusque = défaut d'animation), Add-ins non levé : aucun nouveau bouton. Demande : animation fluide de l'apparition des informations dans ces deux éléments.

## alpha-0.2.3.1.8.8.4.221 — 2026-11-25

Correctif : la bordure orange des boutons « SLICE » / « Exporter » ne suivait pas la déformation du verre (ombre CSS fixe). Elle est maintenant dessinée dans le shader du verre (`liquidGlass.ts`, uniforms `u_underline` / `u_underlineColor`, option `underline` de `GlassPanelBackdrop`) : croissant sur le bord bas, calculé sur la forme déformée (gonflement, aimant, écrasement). Ombres CSS retirées (sauf repli sans WebGL). Type-check passé ; non vérifié à l'écran.

**Justification** : Correctif (le rendu précédent était défectueux), Add-ins non levé : pas de nouveau bouton. Demande : la bordure doit se déformer avec le bouton.

## alpha-0.2.3.1.8.8.3.221 — 2026-11-25

Correctif (hypothèse, non reproduite) : rideau d'espace : une impulsion `apex-gcode-loading` brève arrivant pendant le dévoilage relançait aussitôt un rideau complet (clignotement, rideau « invisible »), ce que l'ancienne attente d'une seconde masquait. Le rideau n'est plus relancé que si le chargement dure 150 ms (`RELAUNCH_DELAY_MS`). Non vérifié : l'extension navigateur n'était pas connectée, aucune exécution de l'application.

**Justification** : Correctif ; Add-ins non levé. Demande : « le rideau ne se voit plus, il y a des bugs ».

## alpha-0.2.3.1.8.8.2.221 — 2026-11-25

Correctif : rideau d'espace : la superposition de 90 ms de la version précédente est retirée, car le switch se faisait alors que des tuiles étaient encore transparentes : la nouvelle scène y apparaissait au lieu de l'espace quitté (saccade). Le switch a de nouveau lieu une fois toutes les tuiles posées et le dévoilage démarre 2 images plus tard (`REVEAL_FRAMES`), sans pause perceptible. Une vraie superposition fluide demanderait un instantané de l'espace source (scène WebGL comprise) : non réalisé. Un dévoilage déjà lancé n'est plus relancé par la vérification. Non vérifié à l'écran.

**Justification** : Correctif (défaut de fluidité introduit par la version précédente), Add-ins non levé. Demande : si superposition, elle doit être fluide, l'espace source restant en cache sur la partie non couverte.

## alpha-0.2.3.1.8.8.1.221 — 2026-11-25

Boutons LiquidGlass « SLICE » et « Exporter » (`SliceSidebar.module.scss`) : bordure inférieure orange `#f59e0b` de 3 px (`box-shadow: inset 0 -3px 0`), qui suit l'arrondi de la pilule, d'après le prototype (onglet « Préparation ») ; atténuée en blanc translucide quand le bouton est désactivé ; conservée dans le repli sans verre WebGL. Non vérifié à l'écran.

**Justification** : Correctif levé (retouche de style d'un bouton existant), Add-ins non levé : aucun bouton ni fonction ajoutés. Demande : appliquer au bouton SLICE (et Export) une bordure inférieure inspirée du code collé et de l'image prototype.

## alpha-0.2.3.1.8.8.1.221 — 2026-11-25

Correctif : rideau d'espace sans pause entre voilage et dévoilage quand rien ne charge : le switch se fait 90 ms avant la fin de la pose des tuiles et le dévoilage démarre 30 ms avant (`SWITCH_LEAD_MS`, `REVEAL_LEAD_MS`), d'où une très légère superposition. Remplace le délai de 100 ms (`COVER_CHECK_MS`). Si un chargement est annoncé après ce point, le comportement de reprise du rideau est inchangé. Non vérifié à l'écran.

**Justification** : Correctif (réglage de la chronologie ajoutée à la version précédente), Add-ins non levé. Demande : pas de pause entre voilage et dévoilage, voire une très légère superposition.

## alpha-0.2.3.1.8.8.0.221 — 2026-11-25

Rideau de changement d'espace (`SpaceTransitionOverlay`) : une fois les tuiles posées et le switch fait, si aucun chargement n'est annoncé (`apex-gcode-loading`) 100 ms plus tard, la scène est dévoilée directement : ni « APEX … », ni barre, et plus de seconde d'attente imposée. Si un chargement est en cours, le voile reste ; le texte et la barre n'apparaissent que si l'attente dépasse 500 ms. Fermeture de l'application inchangée. Nouvelle phase `cover` ; seuils `COVER_CHECK_MS` et `TEXT_DELAY_MS`. Type-check passé ; non vérifié à l'écran (les seuils sont à ajuster au ressenti).

**Justification** : Mineur non levé ; Add-ins levé, car c'est un comportement nouveau de la transition (dévoilement direct), pas un bug. Demande : ne pas afficher texte et barre quand le chargement le permet, dévoiler directement.

## alpha-0.2.3.1.8.7.0.221 — 2026-11-25

Touche Tab : elle ne déplace plus jamais le focus d'un contrôle à l'autre ; elle change d'espace (Préparation → Prévisualisation → Modélisation → Dev → Paramètres, en boucle ; Maj+Tab : précédent ; depuis l'Accueil : premier / dernier). Sans effet pendant une boîte de dialogue, en répétition de touche et dans les 1,2 s qui suivent un changement (rideau de transition). Logique pure testée (`spaceTabCycle.test.ts`), hook `useTabKeySwitch`. Interprétation : « onglet » = onglets d'espace de la barre du haut. Non vérifié à l'écran.

**Justification** : Add-ins levé (nouveau raccourci), Mineur non levé : pas de fonction d'envergure. Demande : Tab ne passe plus de contrôle en contrôle mais change d'onglet.

## alpha-0.2.3.1.8.6.3.221 — 2026-11-25

Correctif : « Réglages Apex » sans halo externe : sélecteur (focus), mode actif de la liste, champ numérique (focus) et interrupteur (pastille active, focus). Le panneau porte `data-apex-no-glow`, lu par `ApexNumberField` et `ApexToggle` : leurs autres usages gardent leur halo. Les ombres noires de relief sont conservées. Type-check non relancé ; non vérifié à l'écran.

**Justification** : Correctif (style), Add-ins non levé : rien d'ajouté. Demande : supprimer les glows externes du panneau et de tous ses sous-composants.

## alpha-0.2.3.1.8.6.3.221 — 2026-11-25

Correctif : `ApexToggle`, voile noir et crénelage pendant l'animation. Le masque d'alpha ajouté en 8.6.2 rendait toute la zone du filtre opaque (noire) : il se multiplie maintenant à la forme. Le contraste du filtre retombe à l'identité en fin de course (avec le flou), ce qui supprime le crénelage des bords et tout saut au retrait du filtre. Non vérifié à l'écran.

**Justification** : Correctif (régression visuelle de 8.6.2 et crénelage), Add-ins non levé : rien n'est ajouté. Demande : « voile noir pendant l'animation, aliasing ».

## alpha-0.2.3.1.8.6.2.221 — 2026-11-25

Correctif : flou des boîtes de dialogue porté de 10 à 12 px (`$card-blur`) ; arrière-plan et couleurs inchangés. Non vérifié à l'écran.

**Justification** : Correctif (réglage de valeur), Add-ins non levé : rien d'ajouté. Demande : « de 4 à 12 ».

## alpha-0.2.3.1.8.6.2.221 — 2026-11-25

Correctif : `ApexToggle`, saccade restante au retour (désactivation). Vraie cause : la pastille d'arrêt est blanche à 65 % ; le contraste du filtre « goutte » la rendait opaque, puis elle retombait à 65 % au retrait du filtre. Le filtre rend maintenant à la pastille d'arrêt sa transparence (matrice alpha dépendant du bleu) et travaille en sRGB. Non vérifié à l'écran.

**Justification** : Correctif (bug visuel), Add-ins non levé : aucun élément ajouté. Demande : la saccade subsistait au retour.

## alpha-0.2.3.1.8.6.1.221 — 2026-11-25

Correctif : `ApexToggle`, saccade en fin d'animation. Le filtre « goutte » (flou + contraste) était retiré d'un coup à 700 ms, ce qui faisait sauter la pastille de sa forme arrondie par le filtre à sa forme carrée. Le flou (`stdDeviation`) retombe maintenant de 1,5 à 0 entre 490 et 700 ms (animation SMIL déclenchée à chaque changement d'état), puis le filtre est retiré sans différence visible. Type-check à passer ; non vérifié à l'écran, aucune vidéo produite (pas d'enregistreur d'écran/ffmpeg disponible).

**Justification** : Correctif (bug visuel), Add-ins non levé : aucun élément ajouté. Demande : filmer l'animation de l'interrupteur et corriger la saccade au retour à la forme carrée.

## alpha-0.2.3.1.8.6.1.221 — 2026-11-25

Correctif : dialogues : flou des boîtes distinct du flou d'arrière-plan et 2,5 × plus fort (4 → 10 px ; arrière-plan inchangé à 6 px, couleurs inchangées). Le flou d'arrière-plan passe sur un calque `::before` : posé sur le parent des cartes, il rendait leur propre flou sans effet. Type-check passé ; non vérifié à l'écran.

**Justification** : Correctif (réglage de rendu d'un composant existant), Add-ins non levé : rien d'ajouté. Demande : différencier les deux flous, celui des boîtes 2,5 × plus fort.

## alpha-0.2.3.1.8.6.0.221 — 2026-11-25

Nouveau composant standard `ApexDialogBackdrop` (`apex-ui`) : fond de dialogue flouté, monté sur `<body>`, dont le flou et les cartes se résorbent à la fermeture avec la même courbe qu'à l'ouverture (400 ms), au lieu de disparaître d'un coup. Adopté par `SliceModal`, `UnlayeredDetectedDialog` et `AxisChangeConfirmDialog` (le fond dupliqué de `SliceModal.module.scss` est supprimé). Type-check passé ; non vérifié à l'écran.

**Justification** : Add-ins levé (nouveau composant du standard) ; Mineur et au-dessus non levés. Demande : appliquer ce floutage au composant dialogue par défaut, avec défloutage progressif, boîte comprise.

## alpha-0.2.3.1.8.5.2.221 — 2026-11-25

Correctif : menu d'Auto-disposition (`ArrangeMenu`) : contour du bouton « Organiser » retiré, textes agrandis (lignes 10,7 → 13 px, bouton 10 → 13 px, champ 9,3 → 12 px), menu élargi à 340 px. Non vérifié à l'écran.

**Justification** : Correctif (retouche de style), Add-ins non levé : aucun élément ajouté. Demande : retirer le contour du bouton et agrandir les textes de la boîte.

## alpha-0.2.3.1.8.5.1.221 — 2026-11-25

Correctif : la boîte de confirmation 3 / 5 axes était dessinée dans le conteneur de la barre des axes (contexte d'empilement propre), donc certains panneaux restaient nets derrière elle ; elle est maintenant montée sur `<body>` par portail. Non vérifié à l'écran.

**Justification** : Correctif (bug d'affichage), Add-ins non levé : aucun élément ajouté. Demande : « certains éléments ne sont pas floutés derrière la boîte de dialogue ».

## alpha-0.2.3.1.8.5.0.221 — 2026-11-25

Sélecteur 3 / 5 axes (`AxisSidebar`) : un clic de l'utilisateur sur l'autre mode ouvre d'abord la boîte « Attention » (`AxisChangeConfirmDialog`) : changement du FORMAT D'EXPORT, renvoi vers le sélecteur « Mode de tranchage » de « Réglages Apex » (Prévisualisation), risque pour l'imprimante, « Êtes-vous sûr.e de vouloir continuer ? ». Annuler (Échap) laisse le mode inchangé ; Continuer (Entrée) l'applique. Les bascules automatiques (G-code chargé) ne demandent rien. Type-check passé ; non vérifié à l'écran. Le sélecteur trouvé est celui d'`AxisSidebar` (aucun autre sélecteur 3/5 axes dans un « profil système »).

**Justification** : Add-ins levé (nouvelle boîte de dialogue) ; Mineur et au-dessus non levés. Demande : confirmation au clic sur le sélecteur 3/5 axes. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent).

## alpha-0.2.3.1.8.4.1.221 — 2026-11-25

Correctif : l'animation du sélecteur 3 / 5 axes ne se voyait pas, car le seuil du filtre « goutte » effaçait la pastille (18 % d'opacité) ; pendant le changement elle est maintenant opaque et c'est le calque qui porte l'opacité. Crédits : « Liquid Toggle » (deepaksslibra, 21st.dev, MIT) ajouté à `credits.ts` et notice MIT en tête de `ApexToggle.tsx`. La page 21st.dev était illisible (404 pour l'outil de lecture, navigateur non connecté) : auteur et licence repris de la demande et de l'adresse ; la ligne de copyright exacte reste à compléter. Non vérifié à l'écran.

**Justification** : niveau Correctif levé (bug d'animation, mentions de licence), Add-ins non levé : aucun élément d'interface ajouté. Demandes : « l'animation ne se fait pas sur le sélecteur 3/5 axes » et ajouter les citations MIT. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent).

## alpha-0.2.3.1.8.4.0.221 — 2026-11-25

Sélecteur 3 axes / 5 axes (`AxisSidebar`) : même animation « goutte » que `ApexToggle`. La pastille ambre ne glisse plus d'un bouton à l'autre : deux pastilles (une par mode), celle du mode quitté se résorbe, celle du mode choisi naît, et un filtre SVG (flou + contraste) les fait fusionner pendant les 0,7 s du changement. Au repos l'apparence est inchangée. Essai, non vérifié à l'écran (réglage du flou et de la durée à ajuster selon le rendu).

**Justification** : niveau Add-ins levé, car c'est une nouvelle animation d'interface ; Mineur et au-dessus non levés : pas de fonction d'envergure. Demande de l'utilisateur : essayer la même animation sur le sélecteur 3/5 axes. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent).

## alpha-0.2.3.1.8.3.1.221 — 2026-11-25

`ApexToggle` : la petite bille de l'animation tombait de haut en bas ; elle file maintenant sur le côté, de la position d'arrêt vers la position active (verticalement pour la variante verticale). Non vérifié à l'écran.

**Justification** : niveau Correctif levé, car c'est la correction d'un sens d'animation ; Add-ins et au-dessus non levés : rien d'ajouté. Demande de l'utilisateur : la bille doit apparaître sur le côté. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent).

## alpha-0.2.3.1.8.3.0.221 — 2026-11-25

Animation « goutte » (effet gooey) sur `ApexToggle`, l'interrupteur unique d'Apex (donc tous les interrupteurs du slicer : Surface-conformal, barre des axes…) : la pastille se résorbe d'un côté et naît de l'autre pendant qu'une goutte tombe, grâce à un filtre SVG (flou + matrice de contraste) appliqué seulement pendant les 0,7 s du changement. Au repos, l'apparence (pastille carrée, ambre, variantes verre et verticale) est inchangée. Non vérifié à l'écran ; l'avertissement `check-limits` sur `Index` (153 lignes) vient de modifications antérieures, non de celle-ci.

**Justification** : niveau Add-ins levé, car c'est une nouvelle animation d'interface sur un composant existant ; Mineur et au-dessus non levés : pas de fonction d'envergure. Demande de l'utilisateur : appliquer l'animation du Toggle fourni aux interrupteurs sans changer leur apparence. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent).

## alpha-0.2.3.1.8.2.3.221 — 2026-11-25

Interrupteur « Lissage non planaire » du panneau de droite de Préparation renommé « Surface-conformal » (libellé, titre d'infobulle et `aria-label`, `EngineSettingsPanel.tsx`). Les catégories des réglages avancés gardent leur nom.

**Justification** : niveau Correctif levé, car c'est un changement de libellé sans fonction nouvelle ; Add-ins et au-dessus non levés : aucun élément ajouté. Demande de l'utilisateur : remplacer le libellé par « Surface-conformal ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent).

## alpha-0.2.3.1.8.2.2.221 — 2026-11-25

Infobulle « Lissage non planaire » : texte remplacé par « Suit adaptativement la forme des surfaces pour éviter au maximum l'effet d'escalier. » (`EngineSettingsPanel.tsx`).

**Justification** : niveau Correctif levé, car c'est une correction de texte sans fonction nouvelle ; Add-ins et au-dessus non levés : aucun élément ajouté. Demande de l'utilisateur : remplacer le texte de description de l'infobulle. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.8.2.1.221 — 2026-11-25

Demande R-040 (moteur, contrat 10 : tête verticale sous les couches conformes) complétée côté interface : `APEX_CONTRACT_VERSION = 10` et schéma resynchronisé (`pnpm schema:sync`), ce qui couvre aussi R-036 à R-039 (contrats 6 à 9, nouveaux champs du schéma). Sans cela, chaque tranchage était refusé (code 2). Aucun nouveau réglage ni texte d'aide à écrire (`schema:verify` passe). Non vérifié par un tranchage réel ; `apex/VERSION` et `VERSIONS.md` à aligner (dépôt non modifié depuis cette session).

**Justification** : niveau Correctif levé, car il s'agit d'un alignement de contrat sans fonction nouvelle ; Add-ins et au-dessus non levés : aucun élément d'interface ajouté. Demande de l'utilisateur : « Lire en distant et compléter R-040 ».

## alpha-0.2.3.1.8.2.0.221 — 2026-11-24

Fenêtre de tranchage : si une seule étape dépasse dix secondes, un message enfant se déroule sous sa barre (« Cela prend un peu plus de temps que prévu… nous avons détecté un avancement »). Si le moteur n'a annoncé aucun avancement (étape, sous-étape, fraction) depuis une minute, le message devient « Cette étape prend beaucoup de temps et nous n'avons pas de réponse du système de calcul… » (bordure rouge). Logique pure `utils/slowStep.ts` (testée), hook `useSlowStepLevel`. Le seuil d'une minute de silence pour « planté » est un choix de ma part, à confirmer. Non vérifié à l'écran.

**Justification** : niveau Add-ins levé, car c'est un nouvel élément d'interface (message d'attente) ; Mineur et au-dessus non levés : pas de fonction d'envergure ; Correctif seul serait trop bas. Demande de l'utilisateur : messages d'attente sous les barres de progression au-delà de dix secondes. `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.8.1.0.221 — 2026-11-24

Demandes R-034 et R-035 (moteur, contrat 5) complétées côté interface. R-035 : `APEX_CONTRACT_VERSION = 5`, schéma resynchronisé (`pnpm schema:sync`, nouveaux champs `skin.stair_min_deg`, `stair_max_deg`, `proxy_loop`, `latest_band`), contrôle du registre adapté au défaut effectif de l'objet imbriqué (`toolpath2d.solid_top_layers` : 4). R-034 : interrupteur « Lissage non planaire » (Element Ardor seulement, éteint par défaut, `utils/ardorSkin.ts`, testé) qui envoie `"skin": {}` quand il est actif et rien sinon, avec son texte d'aide (pente lissée, flancs verticaux hors d'atteinte, durée ×3 à ×5, Z négatif) ; réglages avancés `skin.thickness`, `skin.stair_max_deg`, `skin.latest_band` avec leurs textes. Correction de l'encodage de `engineContract.ts`.

**Justification** : niveau Add-ins levé, car un nouvel interrupteur est ajouté à l'interface ; Mineur et au-dessus non levés : aucune fonction nouvelle d'envergure, le contrat C1 reste compatible. Demande de l'utilisateur : « Consulter en distant R-034-35 et les compléter ».

## alpha-0.2.3.1.6.6.0.221 — 2026-11-19

Rendu 4K : l'interface (panneaux, boutons, menus, HTML) est maintenant incluse dans l'image. La scène reste rendue en 4K par le moteur ; l'interface est capturée dans la fenêtre (`apex:capture-ui`, `capturePage`, résolution de l'écran) avec le canevas 3D masqué et le fond du viewport successivement noir puis blanc, d'où un calque transparent (`utils/overlayAlpha.ts`, testé), agrandi et superposé à la scène (`render4kUi.ts`). Le cadre est masqué pendant la capture. Limite : l'interface est moins nette que la 3D (résolution de l'écran) et le verre dépoli ne floute plus la scène derrière lui. Hors application de bureau, scène seule. Non vérifié à l'écran. Justification : niveau Add-ins, car c'est une fonction nouvelle (interface dans l'export) ; Correctif seul serait trop bas ; mineur et au-dessus non montés. Demande de l'utilisateur : « Maintenant ce sont les éléments d'interface qui ne sont pas exportés » (choix : scène 4K + interface agrandie). `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.5.2.221 — 2026-11-19

Rendu 4K : l'image exportée n'était que la grille, claire, sur fond blanc. Cause : la scène est effacée en transparent (`scene.clearColor` alpha 0, le fond sombre est celui de la page), donc le PNG était transparent. Le rendu utilise maintenant le fond opaque réellement vu derrière le viewport (premier fond opaque des ancêtres du canevas, `#33373f` à défaut), puis rétablit la couleur d'origine (`render4kCapture.ts`). Non vérifié à l'écran. Justification : niveau Correctif, correction d'un défaut sans fonction nouvelle ; Add-ins et au-dessus non montés. Demande de l'utilisateur : « J'obtiens juste une grille blanche ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.5.1.221 — 2026-11-19

Export 4K : « bridge.saveImage is not a function » dans une application lancée avant l'ajout du pont (le preload n'est lu qu'au lancement). `saveRender` retombe sur le téléchargement PNG quand `saveImage` est absent ; le choix PNG/WebP exige de relancer l'application de bureau. Justification : niveau Correctif, correction d'une erreur sans fonction nouvelle ; Add-ins et au-dessus non montés. Demande de l'utilisateur : capture d'écran de l'erreur « bridge.saveImage is not a function ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.5.0.221 — 2026-11-19

Export du rendu 4K en PNG ou WebP au choix : dans l'application de bureau, « Rendre et exporter » ouvre l'explorateur de fichiers (`apex:save-image`, `electron/main.cjs`, `preload.cjs`) avec les filtres PNG et WebP, le format suivant l'extension choisie ; l'interface fournit les deux encodages (`render4kCapture.ts`, WebP qualité maximale). Hors bureau (navigateur), téléchargement PNG comme avant. `renderFileName` prend l'extension (test ajouté). Non vérifié à l'écran. Justification : niveau Add-ins, car c'est une petite fonction nouvelle (choix du format et boîte d'enregistrement) ; Correctif seul serait trop bas ; mineur et au-dessus non montés. Demande de l'utilisateur : « export en WebP ou PNG au choix dans l'explorateur de fichier ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.4.2.221 — 2026-11-19

Cadre de rendu 4K (Ctrl + Maj + 4) : il passait derrière les panneaux (Paramètres…). Il est maintenant rendu dans `document.body` (portail), en position fixe calée sur la zone du viewport, avec un z-index de 100000 (`Render4kFrame.tsx`, `.module.scss`). Non vérifié à l'écran. Justification : niveau Correctif, car c'est la correction d'un défaut d'affichage sans nouvelle fonction ; Add-ins et au-dessus non montés. Demande de l'utilisateur : « Bug, faire en sorte que l'outil capture apparaisse au dessus de tout ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.4.1.221 — 2026-11-19

R-035 (contrat 5) terminée côté interface : `APEX_CONTRACT_VERSION` = 5 et schéma recopié (faits avec R-034) ; deux réglages utilisateur ajoutés dans Trajectoires, « Couches pleines au-dessus » (`toolpath2d.solid_top_layers`, défaut 4) et « Couches pleines en dessous » (`solid_bottom_layers`, défaut 3), avec aide (chiffres du moteur : +5 % à +34 % de filament pour l'ensemble du contrat 5). Choix pris pour le point 3 de R-035 : ne sont affichés que les nouveaux défauts qui sont des feuilles simples ; `field_solver.planar` (objet, nul dans le schéma), l'étape 5d et les anneaux concentriques n'ont pas de réglage dans le registre et restent ceux du moteur. `scripts/sync-engine-schema.cjs` : le défaut vérifié est maintenant celui de l'objet par défaut de `PipelineParams` avant celui du champ (le champ `Step6Params.solid_top_layers` vaut 0, le défaut effectif 4). Justification : niveau Add-ins, car deux réglages nouveaux apparaissent ; mineur et au-dessus non montés. Demande de l'utilisateur : « Choisis pour le point 3. Ensuite termine tout puis lance l'appli de bureau exécutable avec l'algorithme ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.3.1.221 — 2026-11-19

R-034 : interrupteur « Lissage non planaire » dans le panneau de droite de Préparation, visible seulement avec Element Ardor (`EngineSettingsPanel.tsx`, état dans `utils/ardorSkin.ts`, éteint par défaut, mémorisé). Actif, la requête porte `"skin": {}` ; éteint, aucun `skin.*` ne part (`applyArdorSkin`, appelé par `buildEngineOverrides`). Trois réglages avancés ajoutés dans Paramètres › Algorithme, catégorie « Lissage non planaire » : `skin.thickness`, `skin.stair_max_deg`, `skin.latest_band`, avec leur aide (chiffres du moteur : tranchage ×3 à ×5, Z négatif). Schéma recopié depuis le moteur (contrat 5) ; `APEX_CONTRACT_VERSION` passe de 4 à 5, car la copie du schéma l'exige (`schema:verify`) : le reste de R-035 (nouveaux défauts affichés dans le panneau) n'est pas fait. Test `ardorSkin.test.ts`. Non vérifié à l'écran ni par un tranchage réel. Justification : niveau Add-ins, car c'est un nouvel interrupteur ; Correctif seul serait trop bas ; mineur et au-dessus non montés, aucune nouvelle fonction majeure. Demande de l'utilisateur : « Ajouter ça aux paramètres pour Ardor dans le panneau latéral droit de l'espace Préparation, puis appliquer les autres options, ensuite décrire R-035 ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.2.6.221 — 2026-11-18

Prévisualisation, « colorer par » (dégradé) : les couches n'étaient plus distinguables, on ne voyait que la forme d'ensemble et le dégradé. Cause : le matériau des cordons en mode continu (`vertexColorBeadMat`, `gcodeLayerParts/layerScene.ts`) n'était pas éclairé (émissif blanc, `disableLighting`), donc la couleur restait plate. Il est maintenant éclairé (diffuse blanc multiplié par la couleur par sommet, émissif et spéculaire noirs), comme les matériaux par type de ligne : le relief des cordons sépare les couches. Le tronçon vivant sous la buse reste en couleur plate. Non vérifié à l'écran. Justification : niveau Correctif, car c'est la correction d'un défaut d'affichage sans nouvelle fonction ; Add-ins et au-dessus non montés, aucune fonction ajoutée. Demande de l'utilisateur : « Lacune fonctionnelle : en colorant le G-code par gradient, les couches ne sont pas visibles entre elles ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.2.5.221 — 2026-11-18

Prévisualisation : la colonne d'icônes (Coloration / Édition / Fonction) est abaissée de 18 px sous le ViewCube (`PREVIEW_TOOLBAR_TOP_GAP` 10 → 28, `sidebarData.ts`) pour ne plus le frôler. Justification : niveau Correctif, car c'est un ajustement de position d'un élément existant, sans nouvelle fonction ; Add-ins et au-dessus non montés, rien n'est ajouté. Demande de l'utilisateur : « Abaisser la Sidebar ici pour éviter la superposition ». `apex/VERSION` et `VERSIONS.md` à aligner (dépôt `apex` absent de cette machine).

## alpha-0.2.3.1.6.2.4.221 — 2026-11-18

Règle de justification du versionnage ajoutée à `CLAUDE.md` (interface et moteur). Justification : niveau Correctif, car c'est un changement de règle de travail sans nouvelle fonction ni correction de l'application ; Add-ins et au-dessus non montés, aucune fonction ajoutée. Demande de l'utilisateur : « Ajouter une règle de justification du versionnage ». `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.2.3.221 — 2026-11-18

R-033 (contrat 4) : `APEX_CONTRACT_VERSION` passe de 3 à 4 et le schéma des paramètres est recopié depuis apex-engine @ 5af78794 (`skin_projection` actif par défaut côté moteur). Règle absolue ajoutée à `CLAUDE.md` (interface et moteur) : chaque message de l'utilisateur et chaque fin de tâche de l'IA changent la version, au moins le dernier niveau. Correctif incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.2.2.221 — 2026-11-17

ViewCube : les deux boutons (Vue orbitale, Accueil) partagent toute la hauteur de la carte, bord à bord, au lieu d'être centrés : chaque icône est au milieu de sa moitié, et le survol éclaire la moitié entière (coins extérieurs arrondis comme ceux de la carte). Le gizmo d'axes garde sa position. Correctif incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.2.1.221 — 2026-11-17

Viewport : un modèle supprimé restait cliquable et survolable (sa zone de clic invisible le resélectionnait). La suppression le désactive (`setEnabled(false)`) pour que Ctrl+Z le ramène, mais un prédicat passé à `scene.pick` court-circuite le test `isEnabled` de Babylon ; le prédicat du clic et du survol (`uiPickPredicate`, `viewport/viewportPointer.ts`) l'exige désormais, parties d'un modèle dont le parent est supprimé comprises. Testé par `viewportPointer.test.ts`. Correctif incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.2.0.221 — 2026-11-17

Prévisualisation : la case « Afficher la tête d'outil complète » est remplacée par deux cases indépendantes, **« Afficher la buse »** (cochée par défaut) et **« Afficher la tête d'outil »** (corps de la tête, décochée par défaut), dans le panneau du bas et dans l'interface classique. Événement `apex-gcode-show-full-head { show }` remplacé par `apex-gcode-head-visibility { nozzle, body }`, `setFullHead` par `setHeadVisibility(nozzle, body)` ; la bascule passe par `isVisible` maillage par maillage (et non plus `setEnabled`, qui suit les ancêtres) pour qu'aucune partie n'emporte l'autre. Les cases utilisent désormais `ApexCheckbox`. Textes des infobulles à valider. Add-ins incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.1.1.221 — 2026-11-17

ViewCube : les points d'axe situés derrière (X−, Y−, Z−, ou un axe positif qui s'éloigne) ne recouvrent plus les traits des axes situés devant. Tous les traits étaient dessinés d'abord, puis tous les points ; maintenant chaque trait est dessiné avec son point, du plus éloigné au plus proche. Projection et ordre de dessin sortis dans `viewCubeGeometry.ts` (testé par `viewCubeGeometry.test.ts`). Correctif incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.1.0.221 — 2026-11-17

Outil Couper : **gizmo du plan** dans la scène, comme dans Orca Slicer (`viewport/viewportCutGizmo.ts`, gizmos Babylon sur leur propre calque) : une flèche le long de la normale pousse le plan, deux anneaux l'inclinent autour de son centre ; le panneau suit (événement `apex-cut-plane-dragged`, réglages relus par `paramsFromPlane`, testé). Le plan porte désormais un centre 3D (`x`, `y` en plus de la hauteur) : poussé par la flèche, il peut sortir de l'aplomb du modèle, et les anneaux tournent autour d'un point fixe. Icône `cut` redessinée d'après le modèle fourni par l'utilisateur : un cadre (ouvert en bas à gauche) traversé par le trait de coupe en pointillés. Add-ins incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.6.0.0.221 — 2026-11-17

Préparation : outil **Couper** (raccourci **C**), sur le modèle de celui d'Orca Slicer, avec l'interface d'Apex. Nouveau bouton dans la barre d'outils (après Texture) avec sa propre icône maison `cut` : la pièce séparée en deux par le plan de coupe (facette pleine). Un plan translucide traverse le modèle sélectionné ; le panneau sous la barre règle sa hauteur (`ApexSlider` + champ en mm au-dessus du plateau), son inclinaison (A, B, C en degrés), le retourne, et dit pour chaque partie (haute, basse) si on la garde et comment la poser : telle quelle, sur la coupe ou retournée. « Couper » remplace le modèle par ses morceaux, sections refermées (pièces creuses comprises), posés côte à côte sur le plateau ; un seul Ctrl+Z rend le modèle d'origine (nouvelle entrée d'historique « remplacement »). Géométrie pure et testée : `utils/meshCut.ts` (coupe des triangles), `meshCutCap.ts` (raccord des contours, trous reliés par un pont, triangulation par oreilles), `cutPlane.ts` (plan, mise en place, normales) ; scène : `viewport/viewportCut.ts` ; panneau : `CutBox.tsx`. Événements `apex-cut-target-request`, `apex-cut-target`, `apex-cut-plane`, `apex-cut-perform`. La barre d'outils suit désormais le retour à la sélection décidé par le viewport (modèle supprimé, coupe faite), et les raccourcis M / R / S / T / C ne réagissent plus avec Ctrl / Alt (Ctrl+S enregistrait **et** basculait l'outil Échelle). Pas encore repris d'Orca : connecteurs (tenons, goujons), découpe en pièces séparées. Les textures d'un glTF ne suivent pas la coupe (les morceaux prennent la teinte par défaut). Textes des infobulles (`utils/cutTooltips.ts`) à valider. Mineur incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.5.0.0.221 — 2026-11-15

Icônes : toutes les icônes de bibliothèques tierces (Lucide, Tabler Icons, Heroicons) sont remplacées par un jeu dessiné pour Apex, à une charte tirée du logo et des emblèmes Element — ruban de 2 d'épaisseur constante, extrémités coupées net, angles adoucis, contour ouvert en bas à gauche comme le triangle Apex, facettes pleines sans trait (charte complète : `docs/CHARTE_ICONES.md`, partagée avec le site aeloxhardware.com ; décision : `docs/adr/0005-icones-maison.md`). Chaque icône est dessinée d'après le mot et l'espace qu'elle désigne, pas d'après un pictogramme de bibliothèque : Préparation (pièce posée sur le plateau), Prévisualisation (pièce tranchée et point de dépose), Modélisation (profil d'esquisse et son point), Dev (invite de commande), Paramètres (écrou), onglet Édition (nœud et poignées), onglet Fonction (« f »), catégories du moteur (escalier des couches et sa pente, buse inclinée, buse heurtant la pièce, saut à vide entre deux dépôts). 79 glyphes dans `src/lib/icons/` (`glyphs.ts`, `ApexIcon.tsx`, `index.ts`, testés par `icons.test.ts`) ; 59 fichiers changent d'import, les noms et propriétés d'usage sont conservés. L'icône Imprimante représente désormais une imprimante 3D (portique, tête, plateau) ; « Flèches relatives » et « Flèches absolues » forment une paire (repère incliné / repère droit). Les icônes d'axes (`ToolAxisIcons.tsx`) et l'icône Texture, qui recopiaient des tracés Lucide, sont redessinées. `lucide-react`, `@tabler/icons-react` et `@heroicons/react` sont retirés des dépendances et des crédits ; les tests de bout en bout visent `svg.apex-icon-<nom>` (l'onglet Édition : `apex-icon-node-edit`). Inchangés, parce que leur dessin est imposé : les pictogrammes de modélisation fournis (Congé, Chanfrein, Extrusion, Terminer l'esquisse), les motifs de remplissage, la bobine AMS et le cube de vue.

## alpha-0.2.3.1.4.3.1.221 — 2026-11-15

Photosensibilité (WCAG 2.3.1, seuil général de flash) : le fond de l'Accueil et la sphère de l'écran de démarrage ne clignotent plus, sans avertissement à afficher. Mesuré avant correction : 18 flashs/s au pire sur l'Accueil (limite 3) ; le splash passait de justesse, sous le seuil de surface, avec des éclairs à environ 25 Hz. Après : 0,5 flash/s au pire pour l'Accueil, 0 pour le splash ; les deux passent encore avec un seuil de surface deux fois plus sévère. Les éclairs sont devenus des arcs continus qui rampent et changent de place en fondu, et des décharges réglées par une seule horloge (au plus une par créneau de 0,55 s, montée en 90 ms, extinction en une demi-seconde, sans rebond) ; les textures en mouvement de l'Accueil (nuée, couronne, globe, impulsions des circuits) sont plus lentes et plus bleues, pour que la luminance de chaque pixel varie moins. Le shader de l'Accueil passe dans `digitalStorm.frag` (importé en `?raw`, `digitalStormShaders.ts` supprimé). Nouveau contrôle `pnpm check:photosensitivity` (`scripts/check-photosensitivity.cjs`) : rend les deux shaders à 60 i/s dans une fenêtre Electron cachée et les mesure avec `src/utils/photosensitivity.ts` (luminance relative, transitions de 0,1, surface de 25 % du champ de 10°, rouge saturé ; testé par `photosensitivity.test.ts`). Hors CI pour l'instant (il faut un GPU ou SwiftShader). Correctif incrémenté.

## alpha-0.2.3.1.4.3.0.221 — 2026-11-15

Accueil : le fond « chute de lumière » est remplacé par un orage numérique (`DigitalStorm.tsx`, `digitalStormEngine.ts`, `digitalStormShaders.ts`), bâti sur le shader de la sphère d'énergie de l'écran de démarrage : nuée de filaments et éclairs sur toute la page, globe en pointillés entouré d'orbites au centre, pistes de circuit parcourues d'impulsions sur les côtés. Un seul passage WebGL, plafonné à 1600 x 900 pixels dessinés, arrêté quand la page est cachée, figé si le système demande moins d'animations. `Lightfall.tsx`, `lightfallEngine.ts`, `lightfallGl.ts` et `lightfallShaders.ts` sont supprimés (leurs entrées quittent `quality-baseline.json`). Tests `digitalStormEngine.test.ts`. Add-ins incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.4.2.0.221 — 2026-11-15

Écran de démarrage : l'animation d'anneaux est remplacée par la sphère d'énergie d'apex-prez (shader WebGL copié de `src/energy-sphere/shader.ts`), dans une fenêtre transparente posée sur le splash (`electron/splash-sphere.cjs`, `splash-sphere.html`) : l'éclat et une ombre portée débordent de la carte. Add-ins incrémenté. `apex/VERSION` et `VERSIONS.md` à aligner.

## alpha-0.2.3.1.4.1.0.221 — 2026-11-04

Numéro aligné sur `apex/VERSION` (moteur en `.4.1` : dépendances déclarées et figées, CI du moteur). Aucun changement dans l'interface.

## alpha-0.2.3.1.4.0.0.221 — 2026-11-04

Contrat moteur ↔ interface passé de 2 à **3** (R-027, décision de l'utilisateur du 2026-11-04 : les défauts de buse très bas d'Element Aeolis sont gardés ; un défaut qui change le G-code incrémente le contrat, RULES §4.1). `APEX_CONTRACT_VERSION = 3` (`src/utils/engineContract.ts`), schéma et types resynchronisés (`schema:sync`, `schema:check` verts). Libellé « Angle de la buse » renommé **« Angle maximum buse-paroi »** (`EngineSettingsPanel.tsx`) ; le sens du réglage ne change pas. **À fusionner avec la PR du moteur qui passe le contrat à 3** : l'interface refuse un moteur d'une autre version. Mineur incrémenté.

## alpha-0.2.3.1.3.17.0.221 — 2026-11-04

Numéro aligné sur `apex/VERSION` (moteur en `.17` : prototypes archivés dans la branche `archives` de `apex-engine`). Aucun changement dans l'interface.

## alpha-0.2.3.1.3.16.0.221 — 2026-11-04

Numéro aligné sur `apex/VERSION` : le moteur est passé à `.16` (`apex-engine` @ 61e23fe, outil de limites et nettoyage du dépôt), et le numéro le plus élevé s'applique (RULES §9.1). Aucun changement dans l'interface.

## alpha-0.2.3.1.3.15.0.221 — 2026-11-04

R-031 point 5 : le rayon du plateau vient du profil d'imprimante (`apex.plate_radius_mm`, `utils/machineProfile.ts`). Décision de l'utilisateur (2026-11-04) : **150 mm** (le viewport, l'analyseur G-code et l'arrangement utilisaient 125 mm en dur alors que le profil, et le moteur via `platform_radius`, disaient 150). Changement visible : plateau, volume d'impression, limites de l'arrangement et détection « hors plateau » des G-code cartésiens passent de 125 à 150 mm. La vue par défaut de la caméra suit (2,4 rayons, soit 360 mm au lieu de 300) : le plateau garde la même taille à l'écran. Reste en dur : la hauteur du volume (130 mm), faute de donnée dans le profil. Test `plateRadius.test.ts`. Add-ins incrémenté.

## alpha-0.2.3.1.3.14.0.221 — 2026-11-04

R-031 point 3 : tests du client du noyau d'édition (`src/utils/editKernelClient.test.ts`, 5 tests sur un vrai `MessageChannel`, sans simulacre) : protocole `{id, op, args}`, erreurs du noyau, hors application de bureau, glissement « la plus récente remplace celle qui attend », commit qui écarte le glissement en attente puis applique la position finale. Vérifiés par mutation (les deux règles, une fois retirées, font échouer un test). Reste à couvrir : la logique du viewport. Add-ins incrémenté.

## alpha-0.2.3.1.3.13.0.221 — 2026-11-04

R-031 point 6 : `CLAUDE.md` ramené de 302 à 160 lignes. Les sections de conception détaillée et d'historique sont déplacées sans modification dans `docs/` (`EDITION_GCODE.md`, `CLASSIC_INTERFACE.md`, `POLAR_CONVERTER.md`, `ROADMAP_UI.md`) et laissent un pointeur. Liste des dettes connues mise à jour (3 fichiers, 52 fonctions). Add-ins incrémenté.

## alpha-0.2.3.1.3.12.0.221 — 2026-11-04

CI : version de pnpm fixée (`packageManager: pnpm@10.28.0`, sans elle `pnpm/action-setup` échoue) ; le dossier `slicer_engine/` récupéré par la CI est exclu d'ESLint. Add-ins incrémenté.

## alpha-0.2.3.1.3.11.0.221 — 2026-11-03

R-031 point 6 : un seul gestionnaire de paquets, **pnpm** (choisi : `CLAUDE.md`, `pnpm-workspace.yaml` et la CI l'utilisent déjà, installation figée `--frozen-lockfile`, stockage dédupliqué). `package-lock.json` supprimé ; `pnpm-lock.yaml` fait foi. Numéro aligné sur `apex/VERSION` (RULES §9.1 : le plus élevé s'applique). Add-ins incrémenté.

## alpha-0.2.3.1.3.10.0.221 — 2026-11-03

R-031 point 1 : `ModelingSidebar.tsx` 1 183 → 793 lignes (arborescence `ModelingTree.tsx`, paramètres `ModelingFeatureParams.tsx`, barre d'esquisse `ModelingSketchBar.tsx`, tables dans `modelingData.tsx`). Aucun changement de comportement ; Add-ins incrémenté. Vérifié : `tsc`, lint, 79 tests, et capture de l'espace Modélisation identique au pixel près avant/après (Chromium headless, sans modèle chargé : l'arborescence peuplée n'est pas exercée). Dette de fichiers restante : 3 (Viewport3D, gcodeLayer, gcodeEditController).

## alpha-0.2.3.1.3.9.0.221 — 2026-11-03

R-031 point 3 : test de l'aller-retour `gcodeParse` ↔ `gcodeWriter` (`src/utils/gcodeWriter.test.ts`) : texte inchangé sans édition, étiquettes `;TYPE:` et commentaires de fin de ligne conservés après édition, valeur éditée relue par l'analyseur. Vérifié par mutation (un writer qui perd les commentaires fait échouer le test). Reste à couvrir : logique du viewport, client du noyau d'édition. Add-ins incrémenté.

## alpha-0.2.3.1.3.8.0.221 — 2026-11-03

R-031 point 1 : `EditNode.tsx` 1 025 → 400 lignes (poignée, gouttelette, constantes d'animation et icônes dans `editNodeParts.tsx`, types dans `editNodeTypes.ts`). Aucun changement de comportement ; Add-ins incrémenté. Dette de fichiers restante : 4 (Viewport3D, gcodeLayer, gcodeEditController, ModelingSidebar). Le composant `Handle` (331 lignes) a changé de fichier sans changer de taille : sa dette est reportée telle quelle dans `limits-baseline.json`, à découper ensuite.

## alpha-0.2.3.1.3.7.0.221 — 2026-11-03

R-031 point 1 : `CategoriesSidebar.tsx` 1 042 → 800 lignes (catalogue des catégories dans `categoriesData.tsx`, géométrie et animations dans `categoriesMotion.ts`). Aucun changement de comportement ; Add-ins incrémenté. Dette de fichiers restante : 5 (Viewport3D, gcodeLayer, gcodeEditController, ModelingSidebar, EditNode).

## alpha-0.2.3.1.3.6.0.221 — 2026-11-03

R-031 point 1 : `EditionPanel.tsx` 911 → 717 lignes (listes de choix et textes dans `editionPanelData.ts`, `NumberField` et `NormalGraph` dans `EditionPanelWidgets.tsx`). Aucun changement de comportement ; Add-ins incrémenté. Dette de fichiers restante : 6.

## alpha-0.2.3.1.3.5.0.221 — 2026-11-03

R-031 point 1 : `Lightfall.tsx` 819 → 566 lignes (GLSL dans `lightfallShaders.ts`) et `Sidebar.tsx` 864 → 792 (tables statiques dans `sidebarData.ts`). Aucun changement de comportement ; Add-ins incrémenté. Dette de fichiers restante : 7 (Viewport3D, gcodeLayer, gcodeEditController, ModelingSidebar, CategoriesSidebar, EditNode, EditionPanel).

## alpha-0.2.3.1.3.4.0.221 — 2026-11-03

R-031 point 1 : `gcodeParse.ts` 1 093 → 793 lignes (sous la limite de 800). Aucun changement de comportement ; Add-ins incrémenté.

- Types sortis dans `gcodeTypes.ts`, constantes et utilitaires dans `gcodeParseConstants.ts`, planificateur de temps cartésien dans `gcodePlanTimes.ts` ; `gcodeParse.ts` les ré-exporte, les importeurs ne changent pas.
- Dette restante dans ce fichier : `parseGCode` (630 lignes, une seule fonction).

## alpha-0.2.3.1.3.3.0.221 — 2026-11-03

R-031 point 2 : TypeScript strict. Add-ins incrémenté.

- `strict`, `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters` activés dans `tsconfig.app.json` et `tsconfig.json` (0 erreur de type ; ne plus jamais les relâcher).
- Code mort retiré par le compilateur : imports et variables inutilisés, `createBoundaryMaterial` (Viewport3D, −55 lignes), paramètre `onOpenModel` de `Sidebar`.
- Types précisés : `.catch((): void => undefined)`, `RefObject<… | null>`, union discriminée des lignes de grille, `getCustomCode` de `EditDeformPlugin`.

## alpha-0.2.3.1.3.2.0.221 — 2026-11-03

R-031 (qualité sans compromis), première passe : l'outillage. Add-ins incrémenté.

- `scripts/check-limits.cjs` + `scripts/limits-baseline.json` : fichier ≤ 800 lignes, fonction ≤ 80 (composant ≤ 150), ≤ 8 paramètres, avec cliquet (aucune dette ne grossit, aucune nouvelle). Branché sur `pnpm lint`. Dette de départ : **10 fichiers, 53 fonctions, 3 signatures** hors limite (dont `Viewport3D.tsx` 6 552 lignes et son effet unique de 5 806 lignes).
- CI (`.github/workflows/ci.yml`) : lint + limites, `tsc`, tests, `schema:check`, `vectors:check`.
- Types : `pnpm typecheck` ; 10 erreurs préexistantes corrigées (`as const` sur les courbes d'animation). Lint : 6 erreurs préexistantes corrigées ; `src/components/ui` (shadcn généré) et `icons-main` (icônes tierces) exclus d'ESLint.
- Code mort supprimé : `GCodePointInspector.tsx` (aucun import, types disparus).

## alpha-0.2.3.1.3.1.0.221 — 2026-10-31

Rattrapage de versionnage : ces changements figuraient dans le commit `1f6e905` sans entrée propre. Ils sont rangés par thème, du niveau le plus bas au plus haut. Aucun n'a été revu dans l'application pour cet historique (descriptions tirées du code et de ses commentaires). Le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

- Bandeau Apex (`TitleBar.tsx`, 32 px) : la barre de titre native est masquée (`titleBarStyle: 'hidden'`), seuls les boutons réduire / agrandir / fermer restent, aux couleurs d'Apex ; lancement agrandi, icône d'Apex pour les fenêtres et la barre des tâches (`electron/icon-256.png`), plus d'ouverture automatique des outils de développement.
- `AlphaWatermark.tsx` renommé `BetaWatermark.tsx` (filigrane de la préversion sans valeur « dev »).
- `GlassPanel` : composant unique pour tout panneau flottant en verre (verre en calque à part, animation d'ouverture / fermeture commune). `easing.ts` : la courbe d'accélération d'Apex (`cubic-bezier(0.16, 1, 0.3, 1)`) partagée avec le moteur 3D. `ApexCheckbox` étendu.
- Catalogue d'imprimantes : un dossier ou une imprimante dont le profil ne vient pas d'OrcaSlicer (`apex.orca_source` nul) est inactif ; le catalogue propre à Apex n'est jamais grisé (`electron/profiles.cjs`).
- Icônes des motifs de remplissage (`InfillPatternIcon.tsx`, dessinées pour Apex) et liste des motifs d'Orca (`orcaInfillPatterns.ts`, seuls ceux que le moteur réalise).
- Survol du viewport (`ModelHoverTooltip`) : en Préparation, le modèle sous le curseur et son nombre de triangles ; en Prévisualisation, les valeurs réellement connues du mouvement G-code survolé.
- Tests : `apexSignature.test.ts`, `plateClip.test.ts`, `slicingMode.test.ts`, `orcaRotateGizmo.test.ts`, etc., et script `pnpm test` (vitest). Add-ins incrémenté.

## alpha-0.2.3.1.3.0.0.221 — 2026-10-31

- Filaments : sélecteur de filament (`FilamentSelector`, carte « Filament » sous l'arborescence des modèles) avec panneau de filtres par marque et par type de matériau, inclusifs ou exclusifs (`FilamentFilterPanel`). Catalogue `public/filaments.json` généré par `scripts/profiles/filaments.cjs` depuis les profils d'OrcaSlicer (AGPL-3.0, crédité) ; choix mémorisé sur la machine (`filamentCatalog.ts`). Texte de la licence AGPL-3.0 ajouté dans `public/`. Mineur incrémenté.

## alpha-0.2.3.1.2.0.0.221 — 2026-10-31

- Préparation, gizmos à la OrcaSlicer : rotation (`orcaRotateGizmo.ts`, port de `GLGizmoRotate` : trois anneaux autour du centre du modèle, graduation de 72 crans, accroche à 45° au centre et 5° près de l'anneau, arc d'angle) et mise à l'échelle (`orcaScaleGizmo.ts`, port de `GLGizmoScale3D` : six poignées de face et quatre poignées d'angle du bas, pas de 0,05 avec Maj, échelle autour du centre de la base, ancrage opposé avec Ctrl). Les gizmos se placent sur l'origine du maillage au lieu de son pivot ; `meshScale.ts` garde fixe un point de la pièce pendant une mise à l'échelle.
- Disposition automatique à la OrcaSlicer (`orcaArrange.ts`, port partiel : empreinte convexe gonflée, tri par aire, rotations 0/45/90/135°, placement par polygones de non-recouvrement, fonction objectif, recentrage du tas). Écarts connus (plateau circulaire, empreintes convexes, un seul plateau) listés dans la feuille de route de `CLAUDE.md`.
- Unité de lecture d'un modèle (`modelUnit.ts`, `ScaleUnitPrompt`) : après l'import d'un modèle plausiblement trop petit ou trop grand, l'interface propose de le lire en pouces (×25,4) ou en millimètres ; l'unité courante est accessible au clic droit.
- Import de modèles par glisser-déposer sur le plateau en Préparation (`utils/importModels.ts`, `Sidebar.tsx`).
- Crédits : OrcaSlicer (rotation, mise à l'échelle, disposition, rendu, motifs de remplissage) ajouté à `utils/credits.ts`. Mineur incrémenté.

## alpha-0.2.3.1.1.0.0.221 — 2026-10-31

- Réglages du moteur : éditeur Paramètres › Algorithme (avancé) (`EngineSettingsEditor`) et lignes actives dans les menus de catégorie de Préparation (`EngineItemRow`), sur le même magasin (`utils/engineSettings.ts`), schéma généré (`src/generated/params.schema.*`, vérifié par `schema:verify`) et infobulle explicative par réglage (`engineSettingsHelp.json`). Champs numériques `ApexNumberField` (flèches toujours visibles). Le panneau de droite de Préparation (« Réglages Apex », `EngineSettingsPanel`) ne garde que le sélecteur « Mode de tranchage ».
- Mode de tranchage (`slicingMode.ts`) : Element Aeolis, Element Ardor, Element Arva, Element Aequor ; choix mémorisé par mode d'axes, modes non implémentés inactifs ; seuil de sécurité en triangles qui déclenche la confirmation « Lancer la découpe ». Tranchage Element Aeolis (R-024, R-026) avec réglages de buse (`aeolisNozzle.ts` : angle, longueur) et refus lisible si le maillage n'est pas une surface en hauteur (`sliceController.ts`, `engine-runner.cjs`). Mineur incrémenté.

## alpha-0.2.3.1.0.0.0.221 — 2026-10-31

- Mise à jour automatique à chaque lancement de l'application installée (Windows) : vérifie la dernière release GitHub de `aeloxhardware/apex`, installe sans demander, boîte de dialogue en verre liquide « APEX / MISE À JOUR » avec progression (`electron/update-flow.cjs`, `update.html`). Seuls les fichiers modifiés sont téléchargés (manifeste SHA-256, assets nommés par hash), manifeste signé Ed25519 (clé publique `electron/update-public-key.pem`), fichiers en cours d'exécution renommés en `.old` puis remplacés, retour arrière au moindre échec (`electron/updater.cjs`, testé par `updater.test.ts`). Scripts de publication dans `scripts/update/`, documentation dans `docs/UPDATES.md`, `apexUpdate` dans `package.json`. L'installateur (`installer/`) reçoit des retouches d'interface. Moyen incrémenté.

## alpha-0.2.3.0.5.5.4.221 — 2026-10-31

- Prévisualisation : les touches M, R, S (et T) ne sont plus prises en compte ; elles basculaient les outils de Préparation (déplacer / pivoter / échelle) en arrière-plan (`Sidebar.tsx`). Non vu dans l'application. Correctif incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.5.3.221 — 2026-10-31

- Menu « Colorer par » (légende du tracé) : « Temps écoulé » devient « Ordonnancement » et se place juste sous « Type de ligne » (hors du groupe Cinématique). Les rangées n'ont plus de contour ; elles ont des ombres portées plus marquées. Les petits dégradés de chaque rangée ont une lueur externe (même dégradé flouté, `::before`). Non vu dans l'application. Add-ins incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.4.3.221 — 2026-10-31

- Carte « G-code 3 axes (cartésien) … Convertissez-le » : n'apparaît plus pour un fichier généré par Aeolis (signature Apex), dont le mode 3 axes est un choix du tranchage. Exception limitée aux fichiers signés ; un G-code cartésien importé garde la carte. Ces fichiers restent exportables sans conversion (`canExport`, `use-gcode-preview.ts`). Non vu dans l'application (typage non lancé). Correctif incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.4.2.221 — 2026-10-31

- Sous-menu « Ajouter des modèles pratiques » : taille maximale 3 colonnes × 4 rangées ; au-delà de 12 modèles la grille défile avec le curseur externe d'Apex (`ExternalScrollArea`, à 4 px du bord droit du panneau, visible seulement si le contenu dépasse). Moins de 12 modèles : le panneau se réduit au nombre de rangées nécessaires. Non vu dans l'application (typage vérifié seulement). Correctif incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.4.1.221 — 2026-10-31

- Sous-menu « Ajouter des modèles pratiques » : cascade carte par carte (fondu + glissement), menu toujours instantané. Une carte est révélée dès que sa miniature est prête, jamais moins de 70 ms après la précédente ; quand des miniatures attendent déjà, l'écart se réduit (70 / (1 + en attente), plancher 18 ms) pour rattraper, et si le rendu est lent les cartes suivent son rythme (`useCascade` dans `PracticalModelsGrid.tsx`). Remplace le décalage fixe de 45 ms par rang. Non vu dans l'application (typage vérifié seulement). Correctif incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.4.0.221 — 2026-10-31

- Sous-menu « Ajouter des modèles pratiques » : le panneau s'ouvre tout de suite et les boutons apparaissent en cascade (45 ms d'écart, fondu + léger glissement de 260 ms), chacun dès que sa miniature est prête et que son tour est venu. Les miniatures se dessinent l'une après l'autre dans une file (pause entre deux), sont gardées en image (réouverture instantanée) et leur dessin démarre dès l'ouverture du menu contextuel (`prewarmPracticalModels`). Les rangs de la cascade suivent l'ordre par nom. Non vu dans l'application (typage vérifié seulement). Add-ins incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.3.0.221 — 2026-10-31

- Modèles importés (STL) : rendu par défaut d'OrcaSlicer à la place du matériau standard de Babylon. Port des shaders `gouraud.vs` / `gouraud.fs` d'Orca (lus dans l'installation locale, `resources/shaders/110/`) : ombrage de Gouraud par sommet, lumière du haut (diffuse 0,48, spéculaire 0,075, brillance 20), lumière de face (diffuse 0,18), ambiante 0,3, toutes deux fixées à la caméra (`components/orcaModelMaterial.ts`, composante Z des lumières inversée pour le repère main gauche de Babylon, matrice des normales par maillage). Non repris : détection de pente, hors-volume, plans de coupe. La couleur (gris-bleu, 0,6 / 0,65 / 0,7) reste celle d'Apex : la couleur par défaut d'Orca vient du filament et n'a pas pu être vérifiée dans l'installation. Citation ajoutée dans `utils/credits.ts` (« OrcaSlicer — rendu des modèles », AGPL-3.0) et notice dans le fichier source. Mode interface classique inchangé (matériau plat). Non vu dans l'application (typage vérifié seulement).
- Modèles pratiques : un modèle ajouté prend le nom `test_x`, x = plus petit numéro libre (modèles du plateau et imports en cours), au lieu du nom de son fichier.

## alpha-0.2.3.0.5.2.0.221 — 2026-10-31

- Menu contextuel de Préparation : « Ajouter des modèles pratiques » est actif. Au survol, un sous-menu (même mécanique que « Ajouter une primitive ») affiche une grille de boutons carrés, chacun avec un rendu gris du modèle (miniature dessinée en logiciel sur un canvas 2D, `utils/stlThumbnail.ts`, sans contexte WebGL de plus), triés par nom (ordre naturel). Un clic importe le modèle sur le plateau comme un fichier choisi à la main (`apex-import-model`). Les modèles sont les `.stl` de `src/assets/practical-models/` (liste par `import.meta.glob` : ajouter un fichier suffit). Copiés depuis `slicer_engine/res/test_models` : death, l-triple-axis-overhanged-shape, l_shape_overhang, real_overhang, turkish, plate_1_1, plate_5 (~2 Mo) ; laissés de côté pour le poids : death_hi-res (11 Mo), timetest (5 Mo), plate_2, plate_3, plate_6. Infobulles de bas d'écran de ma rédaction, à valider. Test : lecture des STL réels (2 tests) ; typage vérifié ; rendu non vu dans l'application. Add-ins incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.1.0.221 — 2026-10-31

- Tranchage : un modèle (ou une partie) sous la surface du plateau est coupé à cette surface avant l'envoi au moteur, la section étant rebouchée pour rester un solide fermé (`utils/plateClip.ts`, appelé par `buildPlateStl` avec `clipBelowZ`, déclenché dans `onExportPlateStl` de `Viewport3D.tsx`). Un modèle posé sur le plateau (à 0,01 mm près) n'est pas touché ; un modèle entièrement dessous disparaît (« Aucun modèle sur le plateau »). Une pastille informe quand une coupe a eu lieu. Section : chaînage des segments de coupe en boucles, trous reliés au contour, découpage en oreilles ; un maillage ouvert (boucle non fermée) n'est pas rebouché. Testé par 4 tests unitaires (cube, orientation inversée, anneau à trou, modèle sous le plan : volume et surface fermée) ; pas testé dans l'application ni avec le moteur. Add-ins incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.5.0.0.221 — 2026-10-31

- Préparation, outils Déplacer / Pivoter / Mettre à l'échelle : une boîte `TransformBox` sous la barre d'outils permet de saisir les valeurs exactes du modèle actif (champs `ApexNumberField`, lettres colorées comme les gizmos : X rouge, Y vert, Z bleu). Déplacer : X, Y, Z en mm (centre de la boîte englobante, Z = hauteur de la base au-dessus du plateau, ≥ 0). Pivoter : A, B, C en ° (autour de X, Y, Z ; la base reste sur le plateau et le centre en place). Mettre à l'échelle : taille en mm et échelle en %, par axe, avec la case « Garder les proportions » (cochée par défaut). Événements `apex-transform-request` / `apex-transform-state` / `apex-transform-set` (Viewport3D ↔ boîte), la boîte suit aussi les glissements de gizmo. Limites : seul le modèle actif (dernier sélectionné) est modifié ; taille et échelle suivent les axes locaux du maillage, relativement à son état à la première sélection ; les textes d'infobulle sont de ma rédaction, à valider. Non testé dans l'application (typage des fichiers modifiés vérifié seulement). Niveau Mineur incrémenté, Add-ins et Correctif remis à 0 ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.3.0.4.1.1.221 — 2026-10-31

- Barre d'outils de Préparation : les icônes Déplacer / Pivoter / Mettre à l'échelle (`ToolAxisIcons.tsx`) reprennent les tracés des icônes Lucide `Move3d`, `Rotate3d` et `Scale3d`, découpés par axe (X rouge, vertical bleu, profondeur vert, teinte des gizmos), au lieu des tracés maison. Colorées uniquement quand l'outil est actif, couleur du texte au repos. Non testé dans l'application (rendu non vérifié). Niveau Add-ins incrémenté ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour (dépôt absent de cette machine).

## alpha-0.2.3.0.4.0.1.221 — 2026-10-31

- Prévisualisation, carte de conversion polaire (`GCodeConversionCard`) : elle affichait « l'imprimante sélectionnée imprime en coordonnées polaires » pour tout G-code cartésien, sans consulter l'imprimante. Elle ne s'affiche plus que si l'imprimante choisie déclare au moins 4 axes (`apex.axes_count` de son profil, `profileAxes()` dans `machineProfile.ts`) : une imprimante 3 axes imprime un G-code 3 axes telle quelle, et une machine à axes rotatifs accepte les fichiers 3 ou 5 axes. Nombre d'axes inconnu (« Inconnu » ou absent) : carte masquée, pour ne rien affirmer sans donnée. Sans imprimante choisie dans le menu, c'est le profil par défaut (Aetheris-4, 4 axes) qui s'applique. `PrinterConfigSidebar` transmet désormais aussi le chemin du profil (`onSelectPrinter(name, path?)`) ; `Index.tsx` le lit par `readProfile`.
- Champs numériques (`ApexNumberField`) : le focus se marque par un surlignage cyan doux (teinte + halo) au lieu d'un contour net ; les flèches restent grises pour le contraste. Non testé dans l'application (typage des fichiers modifiés vérifié seulement). Niveau Correctif incrémenté. Le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour (dépôt absent de cette machine).

## alpha-0.2.3.0.4.0.0.221 — 2026-10-30

- Prévisualisation, G-code d'Apex (R-025, prompt `integration/PROMPT_UX_reconnaitre_apex.md`) : le panneau d'informations (`GCodeInfoPanel.tsx`) et l'écran classique (`ClassicApp.tsx`) affichent « Généré par : Apex Slicer V0.2.3.0.3.0.0.221 (alpha) » (numéro de `meta.apex_version`, non arrondi) à la place de « Généré le plus probablement par : … (déduit du format) ». Détection : ligne exacte `; 85Ejj-sV6dI-NXTGl-JiodA-0b8aZ` dans les 40 premières lignes (`utils/apexSignature.ts`, constante unique ; un repère, pas une preuve). Version lue dans le bloc chiffré déjà déchiffré au chargement (`readApexHeader`, un seul déchiffrement par fichier). Bloc absent, tronqué ou illisible : « Apex Slicer (version illisible) » ; version `unknown` ou absente : « Apex Slicer (version inconnue) ». Sans signature, affichage inchangé, jamais « Apex Slicer ». Modèle : `GCodeGenerator.apex?: { version, prerelease, unreadable? }`, une seule fonction `formatGeneratorLabel` pour les deux écrans, priorité signature Apex > signature d'un autre slicer > déduction par le format (`resolveGenerator`). **Pas fait** : classement du fichier (cartésien / polaire) d'après `meta.machine` avant `parseGCode`, autre volet de R-025, resté ouvert. Premiers tests unitaires du dépôt : `vitest` (nouvelle dépendance de développement, `npm test`), 25 tests dans `src/utils/apexSignature.test.ts`, avec les deux exemples du moteur (`python scripts/gen_header_samples.py`) dans `src/utils/__fixtures__/`. Niveau Mineur incrémenté, Add-ins et Correctif remis à 0 (comme le moteur dans `apex/VERSIONS.md` ; convention toujours à confirmer). Non testé dans l'application (tests unitaires et typage seulement).

## alpha-0.2.1.4.5.1.1.221 — 2026-10-28

- Interrupteur de perspective désactivé = **vue orthographique** (demande de l'utilisateur) : plus de fuite, un plan vu de côté (ex. clic sur l'axe X du ViewCube) n'est qu'un trait fin, les vues alignées sur les plans cliqués sont exactes. Molette : zoom multiplicatif vers le curseur (échelle de l'image), plan d'ancrage perpendiculaire à l'axe de vue ; le panoramique reste un décalage d'image. Fenêtre orthographique = `rayon · tan(fov/2)` : l'échelle au point visé ne change pas au basculement et les formules « monde par pixel » (grille, barre d'échelle, étiquettes, pointage G-code, gizmos à taille d'écran fixe) restent exactes ; plan proche négatif. Non testé dans l'application (typage vérifié uniquement). Niveau Mineur incrémenté, Add-ins et Correctif remis à 1 ; le `VERSION` du dépôt partagé `apex` n'a pas été mis à jour.

## alpha-0.2.1.4.4.1.1.221 — 2026-10-27

- Prévisualisation, PrusaSlicer à couches non planaires : les types `;TYPE:Nonplanar solid infill` (violet) et `;TYPE:Nonplanar top solid infill` (marron) sont reconnus au lieu de tomber dans « Personnalisé » ; le générateur affiché devient « PrusaSlicer … (Non-planar fork) ».
- **Contours en l'air** (défaut connu de ce fork, risque de collision) : détection géométrique dans l'ordre de dépôt (`gcodeAirContours.ts`, parois sans matière dessous, tronçons rattachés, montée verticale comprise), nouveau type de ligne rouge « Contour en l'air » (`#FF0000`), coutures de ces tronçons retirées. Infobulle ancrée dans la vue 3D (`airContourCallout.ts` : flou, ombre portée, filtre rouge pulsant à 1 Hz, traits vers les contours, bouton) et suppression (`utils/gcodeAirRemoval.ts` : extrudeur relatif seulement ; le premier dépôt qui suit devient un déplacement ; fichier d'origine intact, copie à l'export). Niveau Mineur incrémenté, Add-ins et Correctif remis à 1 (convention à confirmer : cf. « Not yet defined » de `CLAUDE.md`). Le `VERSION` du dépôt partagé `aeloxhardware/apex` n'a pas été mis à jour depuis cette session.

## alpha-0.2.1.4.3.11.1.221 — 2026-10-21

- Banc de l'Assistant : le cœur du rond n'est plus un shader mais la sphère de réflexion (état `reasoning`) de Thinking Orbs de yogesharc (`@yogesharc/thinking-orbs` 0.1.2, MIT, **nouvelle dépendance** : `package.json`, `pnpm-lock.yaml`), à 40 % du diamètre, dans la couleur du texte (`#334155`). Le rond est flou : flou du verre à 6 px (1 auparavant). Le shader maison (`PhosphorShader.tsx`, dérivé de Phosphor 30 de xordev) est supprimé. Les crédits (Thinking Orbs, Liquid Glass Studio) sont à compléter avant publication : Roadmap de `CLAUDE.md`. Niveau Add-ins incrémenté.

## alpha-0.2.1.4.3.10.1.221 — 2026-10-21

- Banc de l'Assistant, cœur du rond : mécanique entièrement remplacée (user : « un déplacement de la matière, plus une rotation »). Le lancer de rayons autour d'une sphère en rotation du shader Phosphor 30 est abandonné au profit d'un champ de matière (bruit 3D en fbm, déformation de domaine à deux niveaux, relief tiré des dérivées d'écran) qui coule et se replie sur lui-même, sur fond transparent (alpha prémultiplié, bord fondu dans le shader). Temps à vitesse variable, départ aléatoire à chaque ouverture. Seule la formule de palette de Phosphor est conservée (citation et vérification de licence toujours à la Roadmap). Le masque CSS du cœur est retiré. L'entrée 4.3.9.1 ci-dessous décrit l'étape précédente, qui rendait le cœur quasi invisible sur fond clair. Niveau Add-ins incrémenté.
## alpha-0.2.1.4.3.9.1.221 — 2026-10-21

- Banc de l'Assistant, shader du cœur : plus de fond noir (opacité selon la luminosité, teinte conservée, bords en fondu) et mouvement organique : temps à vitesse variable (sinus de périodes sans rapport), axes qui dérivent à leur propre rythme, rayon qui respire, état de départ aléatoire à chaque ouverture, au lieu de la rotation régulière « boule qui roule ». Niveau Add-ins incrémenté.

## alpha-0.2.1.4.3.8.1.221 — 2026-10-21

- Banc de l'Assistant : le shader « Phosphor 30 » (xordev, 21st.dev) occupe le centre du rond (60 % du diamètre, `PhosphorShader.tsx`), posé sur le verre et suivant le rond dans ses déplacements. Sa citation et la vérification de sa licence sont inscrites à la Roadmap de `CLAUDE.md`. Niveau Add-ins incrémenté.

## alpha-0.2.1.4.3.7.1.221 — 2026-10-20

- Banc de l'Assistant : le rond de verre suit le pointeur par un ressort et s'étire selon sa vitesse (idée de Liquid Glass Studio, `springSizeFactor`), via `GlassPull` ; le fond est de nouveau net. Réglages du verre = valeurs par défaut de Liquid Glass Studio (`src/Controls.tsx`) converties dans les unités d'Apex : épaisseur 20 px, flou 1, ombre 0,15 / 25 px / 10 px, ressort react-spring par défaut (170 / 26). Détail et parties non reprises (forme, teinte, fusion, distance de réfraction) en tête de `AssistantLab.tsx`. Niveau Add-ins incrémenté. **Remplace le flou à 6 px de la version précédente.**

## alpha-0.2.1.4.3.6.1.221 — 2026-10-20

- Banc de l'Assistant : le fond vu à travers le rond de verre est flouté (`GLASS_BLUR_PX` = 6 px CSS, contre 0,55 par défaut du verre ; le verre standard d'Apex est à 4). Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.4.3.5.2.221 — 2026-10-20

- Banc de l'Assistant : fond noir sur une vraie carte graphique. Les shaders du verre se compilent en parallèle, donc `LiquidGlassRenderer` n'est pas « prêt » à la création et `setBackground` ignorait silencieusement le damier. Le banc envoie maintenant le fond au verre dans sa boucle, dès qu'il est prêt et après chaque redimensionnement, et signale un échec de compilation à l'écran. Constaté : `NodeLab` appelle `setBackground` de la même façon (au moment du montage), il est probablement touché aussi ; `liquidGlass.ts` n'a pas été modifié. Vérifié par capture sur une GTX 1050 Ti (Direct3D 11). Niveau Correctif incrémenté.

## alpha-0.2.1.4.3.5.1.221 — 2026-10-20

- Banc de l'Assistant (`pnpm dev:lab-assistant`) : un grand rond de verre « Liquid Glass » au centre (diamètre : 55 % du plus petit côté de la page, entre 240 et 520 px), qui réfracte le damier blanc et gris. Même rendu WebGL que le nœud d'édition (`edit-node/liquidGlass.ts`) : le damier est désormais dessiné dans un canevas 2D (le damier CSS reste en repli sans WebGL). Niveau Add-ins incrémenté.

## alpha-0.2.1.4.3.4.1.221 — 2026-10-20

- Banc d'essai isolé de l'Assistant vocal : `pnpm dev:lab-assistant` (port 8091, `vite.lab-assistant.config.ts`, page `src/lab/assistant/`), comme celui des nœuds d'édition. Pour l'instant seulement le fond, un damier blanc et gris. Contrat avec le backend de l'Assistant : `research/assistant/COM.md`. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.4.3.3.4.221 — 2026-10-20

- Notifications (pile) : le bouton « Tout fermer » (croix de la barre qui apparaît au survol) fait disparaître toutes les cartes en cascade (fondu + glissement), de la carte de face vers le fond, avec 90 ms entre deux cartes (`CASCADE_STEP_S`). La pile reste montée 900 ms une fois vide (`LINGER_MS`) : sans cela, le démontage du conteneur coupait net la dernière carte et toute cascade. Niveau Correctif incrémenté.

## alpha-0.2.1.4.3.3.3.221 — 2026-10-20

- Notifications (pile) : inertie du défilement jugée trop vive. Vitesse de pointe réduite (plafond 80 → 30 crans/s, impulsion de cran de molette 1 → 0,3, vitesse du pavé tactile ×0,4) et glisse plus longue (1,2 s à 3,2 s selon la pointe du geste, au lieu de 1 à 3 s) : 8 crans rapprochés parcourent environ 29 cartes en ~2 s, contre 19 avant. Niveau Correctif incrémenté.

## alpha-0.2.1.4.3.3.2.221 — 2026-10-20

- Modélisation : les corps créés par extrusion (couvercle, parois, fond) ont désormais leurs faces et leurs arêtes sélectionnables et surlignées au survol, comme celles d'un modèle importé (`isSolid`). Leurs maillages portent maintenant des normales (nécessaires au choix d'une face). Niveau Correctif incrémenté.

## alpha-0.2.1.4.3.3.1.221 — 2026-10-20

- Modélisation : sélection d'arête. Au survol, l'arête visible la plus proche du pointeur (tolérance 7 px, `EDGE_PICK_PX`) est tracée ; le clic la choisit (second clic = désélection). Une arête = chaîne d'arêtes vives (> 25° entre faces voisines, bords libres) prolongée tant qu'elle tourne de moins de 35° : un côté droit ou un cercle tessellé est une seule arête ; profils d'esquisse : côtés des rectangles. L'arête proche l'emporte sur la face qu'elle borde ; plus loin, la face reste sélectionnable. Les arêtes masquées par une surface ne sont pas choisies.
- Touche E (espace Modélisation) : lance l'Extrusion comme un clic sur l'outil ; une face déjà choisie est reprise par l'outil. Sans effet en saisie de texte, avec modificateur, en esquisse, ou outil déjà actif. Niveau Mineur incrémenté.

## alpha-0.2.1.4.2.3.1.221 — 2026-10-20

- Modélisation : sélection de face hors outil Extrusion. Avec l'outil de sélection, le survol d'une face plane (corps, profil d'esquisse, tout objet de la scène) la surligne et le clic la choisit comme avec l'Extrusion (second clic = désélection), sans flèche et sans ouvrir le panneau Extrusion. Un clic sur une face ne sélectionne plus le corps en plus ; hors face, la sélection habituelle reste. Niveau Mineur incrémenté, Correctif remis à 1 (Add-ins conservé : valeur de remise à zéro non définie, cf. « Versioning »).

## alpha-0.2.1.4.1.3.2.221 — 2026-10-20

- Modélisation : le sélecteur « Sélection » (Corps / Face / Arête / Sommet) est entièrement grisé pour l'instant (`SELECTION_LOCKED` dans `ModelingSidebar.tsx`), sans surbrillance du mode actif. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.3.1.221 — 2026-10-20

- Bandeau orange d'avertissement GPU : il porte maintenant son texte dans le bandeau du bas (attribut `data-apex-tooltip`, sans bulle de souris), dans les deux interfaces. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.4.1.2.14.221 — 2026-10-20

- Notifications (pile) : molette à crans, deuxième passe. (1) Reconnaissance d'un cran faite en pixels physiques (`deltaY × devicePixelRatio`) : avec une mise à l'échelle Windows, un cran arrivait en deltaY non entier et était pris pour un défilement lisse. (2) Chaque cran rapproché ajoute une impulsion proportionnelle à sa cadence à l'élan acquis (au lieu de prendre le maximum) : la vélocité s'accumule et la pile est vraiment « lancée ». Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.13.221 — 2026-10-20

- Notifications (pile) : effet « lancer » du défilement. Les crans de molette de souris rapprochés (< 260 ms, même sens) n'étaient jamais pris en compte par l'inertie (une carte par cran, rien d'autre) : leur cadence donne désormais une vélocité qui s'emballe et glisse 1 à 3 s (`NOTCH_STREAM_GAP_MS`, `NOTCH_TO_VELOCITY`). Un cran isolé reste une carte exacte. Pour le pavé tactile / molette lisse : vélocité par px/s doublée (`SPEED_TO_VELOCITY` 0,009 → 0,02, `FIRST_EVENT_TO_VELOCITY` 0,03 → 0,06), plafond porté à 80 crans/s. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.12.221 — 2026-10-20

- Notifications (pile) : l'inertie était insuffisante. Le freinage est maintenant calibré sur une durée de glisse : de 1 s (geste lent) à 3 s (geste au plafond de vélocité) après le dernier évènement, selon la vitesse de pointe du geste (`GLIDE_MIN_S`, `GLIDE_MAX_S`). Remplace `INERTIA_GAIN` et le freinage exponentiel + linéaire fixe. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.11.221 — 2026-10-20

- Notifications (pile) : inertie du défilement renforcée. Tant que le geste continue dans le même sens, la vélocité s'emballe (`ACCEL_GAIN`), et le freinage est divisé selon la vitesse maximale atteinte pendant le geste (`INERTIA_GAIN`) : plus on défile vite, plus la pile prend de la vitesse et glisse longtemps. Plafond de vélocité porté de 34 à 48 crans/s. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.10.221 — 2026-10-19

- Notifications (pile) : toutes les cartes se déplacent vers leur nouveau cran (ressort de la pile). La carte de premier plan garde son fondu + glissement de sortie ; la carte d'arrière-plan qui apparaît fait un fondu + glissement de 20 px, sans trajectoire propre. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.9.221 — 2026-10-19

- Notifications (pile) : décalage des cartes de fond et glissement des fondus portés à 20 px, dans l'axe de la flèche de référence (haut-droite pour la pile, bas-gauche pour la sortie et l'entrée). Chaque carte est séparée en un conteneur de position (cran, changé sans animation) et la carte qui porte le fondu et le glissement de 20 px relatif à son cran. Découpe en L des cartes de fond recalculée pour ce décalage (`NotificationStack.module.scss`). Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.8.221 — 2026-10-19

- Notifications (pile) : animation remplacée. La carte de face sort par un fondu + glissement ; la carte qui entre dans la pile visible (arrière-plan) apparaît par un fondu + glissement. Les autres cartes changent de cran sans animation (plus de déplacement dans la pile). Fermer une notification utilise le même fondu + glissement. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.7.221 — 2026-10-19

- Notifications (pile) : les cartes de fond retrouvent leur teinte, mais seulement sur leurs deux bandes visibles (14 px en haut et à droite, découpe en L, `.peek` dans `NotificationStack.module.scss`) : elles ne s'additionnent plus entre elles ni à la carte de face, et le fond ne s'assombrit plus. Corrige la version précédente, qui avait retiré toute teinte aux cartes de fond. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.6.221 — 2026-10-19

- Notifications (pile) : tentative de correction (cartes de fond sans teinte, flou ni ombre), remplacée par `alpha-0.2.1.4.1.2.7.221`.

## alpha-0.2.1.4.1.2.5.221 — 2026-10-18

- Viewport 3D (Prévisualisation) : vue déformée après des zooms (carrés en losanges, plateau ovale, orbite qui ralentit, angle incohérent avec le ViewCube). Deux correctifs prudents, la cause exacte n'ayant pas été reproduite : (1) les vues du ViewCube remettent à zéro le décalage de lentille du panoramique, comme les autres vues prédéfinies ; (2) hors Modélisation, le zoom vers le curseur ne peut plus emmener la cible à plus de 8 × le rayon du plateau (horizontal) ni plus bas que −130 mm. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.4.221 — 2026-10-18

- Esquisse (outil Rectangle) : distance d'aimantation du curseur aux traits fins de la grille réduite de 14 à 7 px (`SKETCH_SNAP_RADIUS_PX`). Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.3.221 — 2026-10-18

- Rideau de fermeture : animation de chargement choisie par l'utilisateur (mélange des strates et de la grille : cinq strates de trois cellules, déposées de bas en haut avec une vague diagonale) ; les dix autres candidates et leurs numéros sont supprimés. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.2.221 — 2026-10-18

- Rideau de fermeture : onzième animation (mélange de la 7 et de la 10) ajoutée aux candidates ; durée de l'écran final remise à la normale (1 s) après la phase de choix, garde-fou de sortie forcée remis à 25 s. Niveau Correctif incrémenté.

## alpha-0.2.1.4.1.2.1.221 — 2026-10-18

- Rideau de fermeture : dix animations de chargement candidates alignées au-dessus du message (`ShutdownLoaders.tsx`, numérotées 1 à 10), en attendant le choix de l'utilisateur ; les neuf autres seront ensuite supprimées. Interface classique : sans animation, inchangée. Niveau Add-ins incrémenté.

## alpha-0.2.1.4.1.1.1.221 — 2026-10-18

- Fermeture de l'application en huit étapes derrière un rideau de transition plein écran, au-dessus de tout, qui remplace « APEX » + nom d'espace par des messages successifs (interface classique : écran noir à plat). Toute demande de fermeture (croix, Alt+F4, quitter) est interceptée par `electron/shutdown.cjs` ; chaque message correspond à une vraie opération : entrées bloquées et sons libérés ; viewport 3D fermé puis scène et moteur libérés (RAM / vRAM) ; file d'événements vidée ; caches de la page et de Chromium purgés, fichiers temporaires `apex-convert-*` supprimés ; analyses G-code annulées et conversions Python terminées ; processus Python, processus d'édition C++ et verre natif arrêtés ; verrou d'instance, raccourcis globaux, entrée de liste de raccourcis de la barre des tâches et exclusion de capture levés ; stockage écrit sur disque, puis sortie. Le nom de l'OS (Windows 10 / Windows 11 / macOS / Linux) est repris dans deux messages. « Fermeture de la session » ferme la session de l'application, jamais celle de l'OS. Les réglages de l'utilisateur sont conservés (ce n'est pas une trace). Garde-fou : sortie forcée après 25 s si la page ne répond plus.
- Niveau Moyen incrémenté ; Mineur, Add-ins et Correctif remis à 1. Builds inchangé (221 : non compté en détail).

## alpha-0.2.1.3.5.1.2.221 — 2026-10-18

- Réglages (échelle de l'interface, Apex Neutral, mode classique/LiquidGlass, etc.) : désormais enregistrés dans un fichier du dossier utilisateur (`apex-settings.json`, `electron/prefs-store.cjs`) et recopiés dans la page avant son chargement, au lieu du seul localStorage qui dépend de l'origine (port de Vite) et peut perdre des écritures. Les réglages déjà présents sont migrés. Niveau Correctif incrémenté.
- Correctif du bandeau GPU : les calques attachés à `document.body` (verre des panneaux, infobulle du bas, modales, barres de défilement) passaient au-dessus du contenu ; ils s'attachent maintenant à la zone de l'interface (`usePortalRoot`).

## alpha-0.2.1.3.5.1.1.221 — 2026-10-18

- Niveau de puissance GPU évalué à chaque démarrage (`electron/gpu-tier.cjs`) : variable `low_gpu_pwr` = 1 si aucun GPU n'atteint au moins une RTX 3080 (comparaison de noms de modèles, pas un banc d'essai chronométré ; forçable en la définissant avant le lancement). Si elle vaut 1 : effets Liquid Glass natifs du splash désactivés, animation de l'Accueil remplacée par une image fixe, et bandeau orange en bas de l'application, sur sa propre ligne (pas en superposition), dont le texte dépend de l'interface (LiquidGlass ou classique).
- Addons natifs (`apex_backdrop.node`, `apex_edit.node`) compilés sur cette machine avec `node native/build.cjs`. Niveau Mineur incrémenté ; Add-ins et Correctif remis à 1.

## alpha-0.2.1.3.4.2.1.221 — 2026-10-13

- Modélisation : outil Extrusion : le corps extrudé apparaît en temps réel pendant que la flèche est tirée ou que la distance est saisie (face déplacée, parois, contours noirs aux seuls bords et coins : pas d'arêtes de triangulation) ; OK le laisse dans la scène. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.4.1.2.221 — 2026-10-13

- Modélisation : outil Extrusion : les plans (profils d'esquisse et faces de modèles) sont surlignés au survol et se désélectionnent par un second clic ; les profils imbriqués ou croisés sont découpés en régions indépendantes selon leurs recouvrements (un rectangle dans un autre = l'anneau et l'intérieur, deux rectangles qui se croisent = trois régions). Niveau Correctif incrémenté.

## alpha-0.2.1.3.4.1.1.221 — 2026-10-13

- Modélisation : outil Extrusion piloté dans la vue 3D. Le sélecteur passe automatiquement sur « Face » (mode précédent rendu à la fin) ; cliquer un profil d'esquisse (rectangle tracé, désormais sélectionnable) ou une face plane d'un modèle (ensemble des triangles coplanaires) la surligne et fait apparaître une flèche parallèle à sa normale, de taille écran constante. La flèche se tire pour régler la distance (aperçu fantôme, valeur en direct dans le panneau, et inversement quand on tape la distance) ; un simple clic sur la flèche active le champ Distance. Une face de modèle s'extrude directement (sans esquisse). Niveau Mineur incrémenté, Add-ins et Correctif remis à 1.

## alpha-0.2.1.3.3.1.7.221 — 2026-10-13

- Modélisation : panneau Extrusion : le texte « Tire le profil d'un plan surfacique… » s'affiche dans le bandeau du bas sur tout le panneau, et l'icône (i) l'affiche seul dans la bulle de souris. Niveau Correctif incrémenté.

## alpha-0.2.1.3.3.1.6.221 — 2026-10-13

- Modélisation : texte de l'outil Extrusion (bouton et info du panneau) : « Tire le profil d'un plan surfacique, parallèlement ou non à sa normale pour générer un volume » (l'outil pourra aussi tirer une face d'un maillage et sera réglable). Niveau Correctif incrémenté.

## alpha-0.2.1.3.3.1.5.221 — 2026-10-13

- Modélisation : panneau Extrusion : alignement corrigé quand l'avertissement « Aucune esquisse » s'affiche (l'enveloppe du tooltip n'occupait qu'une colonne de la grille et décalait toutes les lignes). Niveau Correctif incrémenté.

## alpha-0.2.1.3.3.1.4.221 — 2026-10-13

- Modélisation : panneau Extrusion : distance par défaut 0 mm (champ actif, texte sélectionné ; la valeur 0 reste invalide : contour rouge et OK grisé jusqu'à saisie). Niveau Correctif incrémenté.

## alpha-0.2.1.3.3.1.3.221 — 2026-10-13

- Modélisation : panneau Extrusion : les champs Type, Contours et Type d'étendue sont retirés (solide et distance par défaut ; l'esquisse la plus récente est utilisée, un avertissement s'affiche s'il n'y en a pas). Niveau Correctif incrémenté.

## alpha-0.2.1.3.3.1.2.221 — 2026-10-13

- Modélisation : l'outil Extrusion se sélectionne toujours au clic (il était refusé, avec un message, sans corps sélectionné) ; son panneau indique « Aucune esquisse » s'il n'y en a pas. Une esquisse tracée sans corps est conservée et l'extrusion crée alors le corps qui la porte. Niveau Correctif incrémenté.

## alpha-0.2.1.3.3.1.1.221 — 2026-10-13

- Modélisation : l'outil Extrusion ouvre un panneau latéral droit (Type, Contours, Démarrer, Direction, Étendue, Distance, Opération, OK / Annuler), aux couleurs d'Apex ; OK crée l'extrusion avec les réglages (la feature n'est plus créée au simple clic sur l'outil). Seule l'opération « Nouveau corps » est disponible pour l'instant. Niveau Mineur incrémenté, Add-ins et Correctif remis à 1.

## alpha-0.2.1.3.2.11.5.221 — 2026-10-13

- Modélisation : nouvelle icône du bouton Extrusion (flèche vers le haut au-dessus de deux barres, extrémités arrondies), aussi dans l'arborescence. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.11.4.221 — 2026-10-13

- Modélisation : au retour de l'outil Esquisse, les icônes de la barre réapparaissent en cascade après l'élargissement de la barre, plus lentement (0,42 s chacune) ; le halo du bouton actif n'est plus rogné en rectangle (le rognage des enveloppes ne sert plus qu'au repli). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.11.3.221 — 2026-10-13

- Modélisation : ombre portée sur le sélecteur Corps / Face / Arête / Sommet. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.11.2.221 — 2026-10-13

- Modélisation : animation de la barre d'outils avec l'outil Esquisse rendue fluide : la barre part de sa largeur réellement affichée (elle repartait d'une géométrie périmée, d'où le saut), les icônes se replient en largeur en s'effaçant (le bouton Esquisse glisse au lieu de sauter), puis la barre se raccourcit ; à la fin elle s'élargit tout de suite et les icônes reviennent. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.11.1.221 — 2026-10-13

- Modélisation : quand l'outil Esquisse est actif, les autres icônes de la barre d'outils et la barre de séparation disparaissent en cascade, et la barre se raccourcit (50 px) autour du seul bouton Esquisse, qui reste centré ; tout revient en cascade à la fin de l'esquisse. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.10.1.221 — 2026-10-13

- Modélisation : « Terminer l'esquisse » rend la vue exacte d'avant le bouton Esquisse (caméra, décalage d'image et repère de la grille, avec une animation) ; l'orbite verrouillée n'efface plus le panoramique en perspective. Le bouton Esquisse est séparé du reste de la barre d'outils par une petite barre (barre élargie à 274 px). Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.9.2.221 — 2026-10-13

- Modélisation : la barre d'outils Esquisse est recentrée ; le bouton « Terminer l'esquisse » est posé sur son côté droit, hors du flux. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.9.1.221 — 2026-10-13

- Modélisation : le bouton « Terminer l'esquisse » s'avance vers l'utilisateur au survol (il grossit et son ombre se creuse). Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.8.11.221 — 2026-10-13

- Modélisation : le cube de l'icône « Terminer l'esquisse » est simplifié en un cube simple (hexagone et trois arêtes intérieures, en contours). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.10.221 — 2026-10-13

- Modélisation : le cube de l'icône « Terminer l'esquisse » est dessiné en contours (non plein) ; le reste est inchangé. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.9.221 — 2026-10-13

- Modélisation : icône de « Terminer l'esquisse » : les deux morceaux sont rapprochés et la flèche naît sous le plan plein (filet vide autour des plans), mais moins que d'abord (cube décalé de 2 unités seulement). Largeur du bouton 84 px. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.8.221 — 2026-10-13

- Modélisation : flèche de l'icône « Terminer l'esquisse » descendue au plus bas de la face du cube, au niveau du plan plein (le cube retrouve sa position centrée). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.7.221 — 2026-10-13

- Modélisation : flèche de l'icône « Terminer l'esquisse » centrée verticalement sur la ligne du plan (le cube est remonté de 3 unités pour qu'elle vise sa face). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.6.221 — 2026-10-13

- Modélisation : flèche de l'icône « Terminer l'esquisse » agrandie (plus longue, plus large, tête plus haute) et partant du plan, pour qu'on lise que le plan va vers l'espace 3D. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.5.221 — 2026-10-13

- Modélisation : icône de « Terminer l'esquisse » : les deux morceaux sont alignés sur la même ligne, à hauteur apparente égale, et espacés d'un vide ; bouton élargi (96 px). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.4.221 — 2026-10-13

- Modélisation : icône de « Terminer l'esquisse » refaite en deux morceaux côte à côte, comme la référence fournie (plan en contour au-dessus d'un plan plein, puis cube dans lequel entre une flèche) ; bouton élargi (84 px). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.3.221 — 2026-10-13

- Modélisation : icône de « Terminer l'esquisse » redessinée d'après le pictogramme (plan en contour épais arrondi, filet vide, plan plein en dessous, flèche qui entre), vérifiée par rendu. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.2.221 — 2026-10-13

- Modélisation : le bouton « Terminer l'esquisse » n'a plus de texte (icône seule, carrée) ; son icône reprend le pictogramme fourni : un plan en contour au-dessus d'un plan plein, avec une flèche qui y entre. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.8.1.221 — 2026-10-13

- Modélisation : bouton « Terminer l'esquisse » (icône : flèche traversant un plan en pointillé) à côté de la barre d'outils Esquisse ; il quitte l'outil, désactive le tracé et rend l'orbite. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.7.1.221 — 2026-10-13

- Infobulles du bandeau du bas (sans bulle de souris) ajoutées sur : l'échelle de Modélisation, la pastille d'état du plateau (texte variable selon le modèle), le bandeau du bas lui-même (« Guide pratique indiquant l'opération réalisée par l'élément couramment survolé de l'interface »), les panneaux et barres latérales (catégories de découpe, panneaux de Prévisualisation, panneau Modélisation, liste des modèles, catalogue d'imprimantes, barre de fichiers, barre de découpe / d'export), la coque du sélecteur 3 / 5 axes et la barre d'onglets du haut. Le sélecteur affiche « 5 AXES » à la place de « 4 AXES » (bouton et notification). Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.6.3.221 — 2026-10-13

- Scène 3D : le texte du bandeau du bas au survol du plateau est retiré (le mécanisme `data-apex-tooltip` reste disponible). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.6.2.221 — 2026-10-13

- Infobulle de la scène 3D précisée : elle décrit aussi les commandes (sélection, fenêtre de sélection, orbite, déplacement de la vue, zoom). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.6.1.221 — 2026-10-13

- Infobulles : un élément non interactif peut porter son texte dans le bandeau du bas (attribut `data-apex-tooltip`, sans bulle de souris), géré par TopRightMenu ; le bandeau y revient après tout tooltip précis. Première utilisation : la scène 3D (« Portail d'accès à l'espace tridimensionnel virtuel d'Apex »). Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.5.1.221 — 2026-10-13

- Infobulles : la barre d'outils de Modélisation (« Outils de modélisation ») et la barre d'outils Esquisse (« Boîte à outils Esquisse ») ont leur propre texte, dans le bandeau du bas et dans la bulle de souris, sur leur fond ; leurs boutons gardent le leur. `CustomTooltip` gagne les props `container` et `wrapperStyle`. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.4.2.221 — 2026-10-13

- Modélisation : ombre portée sur les deux champs de texte de l'outil Rectangle. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.4.1.221 — 2026-10-13

- Modélisation, outil Rectangle : après le premier clic, deux champs (longueur, largeur) apparaissent à côté des côtés d'arrivée du tracé ; la longueur est sélectionnée par défaut, texte entièrement sélectionné ; saisie possible à tout moment et appliquée en direct à la forme. Tab passe au champ suivant et verrouille la valeur si elle a été modifiée et est valide ; valeur négative, non numérique, vide ou nulle : contour rouge et Tab remet l'ancienne valeur. Entrée valide le rectangle, Échap l'annule. Pilules arrondies sans contour, fond flouté. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.3.7.221 — 2026-10-13

- Modélisation : carré d'aimantation du « + » un peu plus petit (19 px) et à coins à peine arrondis (2 px). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.3.6.221 — 2026-10-13

- Modélisation : le rideau d'entrée reste affiché (barre qui se répète) jusqu'à ce que la scène soit réellement prête, puis se retire ; garde-fou à 8 s. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.3.6.221 — 2026-10-13

- Rideau de changement d'espace : plus de délai obligatoire de 6 s pour Modélisation ; comme les autres espaces, il ne dure que le temps de la barre horizontale qui s'étend (une fois), prolongé seulement par un chargement réellement en cours. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.3.4.221 — 2026-10-13

- Modélisation : curseur « + » de l'outil Rectangle plus petit (25 px) et carré d'aimantation resserré (21 px) pour que les branches du + dépassent un peu. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.3.3.221 — 2026-10-13

- Paramètres : le choix de la page de démarrage est un sélecteur segmenté à pastille coulissante, comme celui Corps / Face / Arête / Sommet de Modélisation (au lieu de cases à cocher). Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.3.2.221 — 2026-10-13

- Modélisation : le curseur « + » de l'outil Rectangle est plus épais (2 px) et plus grand (31 px) ; son carré d'aimantation est plus grand (38 px, englobe le +), à bords légèrement arrondis et du cyan du thème d'Apex. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.3.1.221 — 2026-10-13

- Paramètres : choix de la page de démarrage (Accueil, Préparation, Prévisualisation ou Modélisation ; cette dernière seulement avec la valeur « dev »). L'application s'ouvre sur l'Accueil puis rejoint l'espace choisi par le même geste que le clic sur son onglet ; l'interface classique démarre directement dessus. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.2.1.221 — 2026-10-13

- Modélisation : outil Rectangle de l'esquisse. À la création d'une esquisse aucun outil n'est actif ; tous sont inactifs et grisés sauf Rectangle (qui demande d'abord un plan). Une fois actif, le curseur devient un « + » blanc simple qui s'aimante aux traits fins de la grille, avec un carré bleu autour quand il est aimanté ; le rectangle se trace au clic-clic ou au glisser, sur le plan de la grille, et est rangé dans les entités de l'esquisse. Le clic ne sélectionne plus de modèle pendant le tracé. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.2.1.2.221 — 2026-10-13

- Modélisation : grille régulière à deux familles de traits seulement (principaux et fins = principal / 5), comme Fusion ; pas principal « rond » (1 / 2,5 / 5 / 10 x 10^k) d'au moins 90 px à l'écran, donc ~25 mm par défaut au lieu de 10 mm ; la grille se subdivise moins vite au zoom. Niveau Correctif incrémenté.

## alpha-0.2.1.3.2.1.1.221 — 2026-10-13

- Modélisation : la grille s'aligne sur le plan choisi (clic sur un plan ou une face plane pendant la création d'une esquisse, ou sur une face du ViewCube hors esquisse) ; l'orbite ne la change jamais. La vue est orientée pour que les axes x et z de la grille correspondent à la droite et au haut de l'écran. Axes colorés du monde affichés seulement s'ils reposent dans le plan, axes locaux gris pour une face quelconque ; cible caméra et zoom vers le curseur suivent le plan. Niveau Mineur incrémenté, Add-ins et Correctif remis à 1.

## alpha-0.2.1.3.1.4.6.221 — 2026-10-13

- Modélisation : l'orbite est impossible pendant le dessin d'une esquisse (dès le clic sur un plan ou une face plane, jusqu'au changement d'outil, à l'annulation ou à la sortie de l'espace) ; panoramique et zoom restent libres. Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.4.5.221 — 2026-10-13

- Modélisation : la sélection d'un plan d'esquisse ne se fait plus qu'au clic gauche (le clic droit et le clic molette, utilisés pour se déplacer, ne la déclenchent plus). Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.4.4.221 — 2026-10-13

- Modélisation : calage de l'indicateur du sélecteur Corps / Face / Arête / Sommet corrigé (la correction précédente le décalait : les boutons sont enveloppés par l'infobulle, leur offsetParent n'est pas la barre). Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.4.3.221 — 2026-10-13

- Modélisation : les plans d'esquisse sont réellement opaques (rendus après la grille et les chiffres, qui ne transparaissent plus) et leur taille à l'écran est réduite de moitié. Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.4.2.221 — 2026-10-13

- Modélisation : les plans d'esquisse sélectionnables sont d'un gris clair uni (au lieu du verre dépoli bleuté) ; cyan clair uni au survol. Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.4.1.221 — 2026-10-13

- Modélisation : au clic sur Esquisse, les plans sélectionnables (plaques, repère, axes) gardent une taille constante à l'écran quel que soit le zoom. Niveau Add-ins incrémenté, Correctif remis à 1 (comme à la dernière montée d'Add-ins).

## alpha-0.2.1.3.1.3.5.221 — 2026-10-13

- Modélisation : l'indicateur du sélecteur Corps / Face / Arête / Sommet n'est plus déformé à l'ouverture de l'espace depuis un autre espace (mesure insensible à l'animation d'entrée, remesurée au redimensionnement). Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.3.4.221 — 2026-10-13

- Modélisation : la grille est un carré fini (comme Fusion) de ±100 pas, dont la taille change à chaque changement d'échelle ; plan lointain de la caméra proportionnel au rayon (le sol ne s'efface plus au-delà de 10 m). Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.3.3.221 — 2026-10-13

- Modélisation : l'intensité et l'épaisseur de chaque famille de traits de la grille sont calculées d'après son écart au niveau de la cible (et non au pixel local) : la grille de taille moyenne ne s'estompe plus au loin. Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.3.2.221 — 2026-10-13

- Modélisation : la grille n'est plus estompée dans l'espace (ni avec la distance, ni vers le bord du plan) : les mêmes familles de traits sont affichées partout ; seul un fondu selon le zoom subsiste. Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.3.1.221 — 2026-10-09

- Interface moderne : le Viewport3D est toujours préchargé au lancement (monté invisible sous l'Accueil, puis démonté) ; le splash attend l'Accueil et le viewport, avec le message « Ouverture du portail d'accès à l'espace virtuel 3D... ». Interface classique inchangée. Niveau Add-ins incrémenté, Correctif remis à 1.

## alpha-0.2.1.3.1.2.2.221 — 2026-10-09

- Démarrage : plus d'écran noir entre le splash et l'application. La fenêtre principale est montrée invisible (opacité 0), le splash reste jusqu'à ce que des images aient été présentées, puis la fenêtre est opacifiée et le splash fermé. Niveau Correctif incrémenté.

## alpha-0.2.1.3.1.2.1.221 — 2026-10-08

- Paramètres : bouton « Désinstaller Apex Slicer… » (section Application), proposé seulement dans l'application installée par l'installateur (désinstalleur à côté de l'exe) ; même script que le raccourci du menu Démarrer et que la liste de raccourcis de la barre des tâches (confirmation, UAC, suppression). Niveau Add-ins incrémenté.

## alpha-0.2.1.3.1.1.1.221 — 2026-10-08

- Interface choisie au lancement : LiquidGlass (par défaut) ou **interface classique**, une interface SÉPARÉE (l'interface principale n'est jamais chargée) : mêmes espaces et même logique, vrai noir et blanc, coins droits, police système, aucune animation ni transparence. Viewport allégé : ni grille, ni pipeline MSAA/FXAA, axes blancs avec lettres X Y Z, sélection par contour ; case « Rendre le plateau avec ombres » (décochée : plateau noir et modèles d'une seule teinte sans éclairage ; cochée : verre du plateau et matériaux éclairés). Valeur lue une seule fois au démarrage : `--ui=classic` / `APEX_UI=classic` (Electron), `?ui=classic` (navigateur), sinon le réglage de Paramètres, sinon LiquidGlass. Deux premiers essais refusés par l'utilisateur (interface en tableaux seuls ; copie aplatie de l'interface principale).
- Niveau Moyen incrémenté ; Mineur, Add-ins et Correctif remis à 1 (valeurs de remise à zéro non définies par l'utilisateur : à confirmer). Builds inchangé (221).

## alpha-0.2.1.2.1.1.1.221 — 2026-10-08

- Valeur « dev » (Paramètres) : désactivée, l'application passe en préversion : raccourcis du navigateur bloqués (Ctrl+R, Ctrl+Maj+R, F5, F12…), espaces Dev / Préparation / Modélisation cachés, onglet « Fonction » grisé (« Arrive bientôt »), filigrane « ALPHA » en diagonale, notice de préversion au centre de l'écran, texte d'accueil de préversion.
- Système de versionnage à huit niveaux, version affichée sur l'écran de démarrage et dans la notice.
- Compteurs Add-ins (1), Correctif (1) et Builds (221) : valeurs par défaut choisies par l'utilisateur, non vérifiables dans l'historique git.

## Versions antérieures (rétro-reconstruites depuis l'historique git, non numérotées à l'époque)

- **Global 2, Majeur 1** — Édition du G-code par poignées dans l'espace Prévisualisation (noyau C++, nœud d'édition, 2026-10-01 → 2026-10-07).
- **Global 2, avant Majeur 1** — espace Prévisualisation G-code (2026-09-28), installeur et Modélisation (2026-09-13 → 2026-09-20), interface de base et viewport (2026-08-17 →).
- **Global 1** — LiquidGlass v1 sans espaces de travail (hors dépôt).
- **Global 0** — version initiale (hors dépôt).
