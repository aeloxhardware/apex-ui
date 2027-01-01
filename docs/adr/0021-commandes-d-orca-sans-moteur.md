# ADR 0021 : commandes d'OrcaSlicer qui se passent du moteur

Date : 2026-12-31. Statut : accepté (demande de l'utilisateur : faire marcher les fonctions grisées, d'après Orca, sans toucher au moteur).

## Décision

- **Ce qui ne dépend que de la géométrie ou de l'affichage est fait dans l'interface** ; le reste garde son repère « Arrive bientôt ».
- **Orientation automatique** : portage d'`AutoOrienter` (`utils/orcaOrient.ts`), mode « volume de support minimal ». Écarts : enveloppe
  convexe approchée par des directions réparties (`utils/convexHull.ts`), ni faces d'apparence ni refroidissement.
- **Import OBJ, AMF, 3MF, Zip** : converti en STL avant la scène (`utils/modelFormats.ts`), donc un seul chemin d'import. Les placements
  d'un AMF (« constellation ») ne sont pas repris. Ouvrir un 3MF reste « Ouvrir un projet » ; l'importer ajoute ses modèles au plateau.
- **Outils d'objet** (`viewport/viewportModelTools.ts`) : toute modification du plateau passe par l'historique, un Ctrl+Z l'annule.
- **« Imprimable »** : l'objet reste sur le plateau, mais n'est pas donné au moteur.
- **Modes d'affichage** (`utils/viewModes.ts`, `viewport/viewportViewModes.ts`) : valables jusqu'à la fermeture ; aucun repère n'est ajouté
  aux modèles, donc rien ne passe dans un export. Les surplombs ne sont colorés que sur les modèles à la matière d'Apex, pas sur les GLB.
- **Accès rapide** : seules les commandes qui agissent maintenant y sont proposées, avec tous les réglages de Traitement.
- **Maj+Tab** d'Orca (replier le panneau) n'est pas repris : Tab et Maj+Tab alternent déjà Préparation et Prévisualisation.
- **Coût** : masse × prix au kilo de la fiche. Aucune monnaie n'est affichée, les fiches d'Orca n'en disent pas.

## Conséquences

Orca découpe aussi des instances liées, des plaques nommées et des supports peints : rien de cela n'est simulé ici.
