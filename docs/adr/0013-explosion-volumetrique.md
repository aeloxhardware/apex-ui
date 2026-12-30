# ADR 0013 : explosion en volume, précédée d'un trou de ver

Date : 2026-12-28. Statut : accepté (demande de l'utilisateur, `docs/requetes/explosion-volumetrique.xml`).
**Rendu, durées, contrastes et chiffres remplacés par l'ADR 0015** ; le canevas unique, la capture et le choix de la piste A restent.

## Contexte

L'explosion d'une bobine jetée hors de l'AMS (ADR 0011) était un dessin à plat. L'utilisateur la veut en volume, avec des couleurs
vives, et précédée d'un trou de ver qui attire l'interface autour du point d'impact. Les éléments de l'interface ne doivent pas
être touchés, et la page n'a pas accès à ses propres pixels : c'est la difficulté.

## Décision

- **Un seul canevas WebGL2** par-dessus l'interface (`components/ams/explosion/`), créé au survol de l'AMS, partagé par toutes les
  explosions, retiré de la page au repos. Shaders écrits ici, aucune dépendance. Fumée, feu et lumière sont calculés le long de
  chaque rayon ; éclats et fils sont de vrais objets. Tout ne dépend que du temps, de la couleur et d'une graine.
- **Distorsion : piste A, une capture de la fenêtre déformée dans le shader.** Electron la rend en points bruts
  (`electron/ui-pixels.cjs`, canal `apex:capture-ui-pixels`, 16 à 55 ms). Elle est prise pendant le vol, la bobine en est
  effacée (`shotPatch.ts`), elle reste en mémoire et disparaît avec l'effet. En retard de plus de 150 ms, on s'en passe.
- **Piste B essayée et écartée** : filtre de déplacement SVG sur ce qui est derrière. Elle agit sur l'interface vivante, mais
  casse les lignes et les textes en escalier, ne permet ni flou de mouvement ni gorge colorée, et se coupe près des bords.

  ![Les deux pistes sur le panneau de réglages et la vue 3D](images/0013-pistes-distorsion.jpg)

- **Dans un navigateur, pas de capture : l'explosion vient sans trou de ver.** Sans WebGL2, la bobine disparaît sans effet.
- **Éclairs (WCAG 2.3.1).** Trois choix en découlent :
  - deux allumages sont espacés d'au moins 1,2 s (`IGNITION_GAP_S`) : on mesurait 5,5 éclairs par seconde à 0,25 s,
    4 à 0,5 s, 3 à 1 s, et 1 à 1,2 s ;
  - l'interface aspirée perd du contraste selon la quantité de texte (`explosionCalm.ts`) ;
  - le rouge saturé est limité dans la dernière passe.

## Conséquences

- `pnpm check:photosensitivity` rejoue le vrai moteur sur une image de l'interface et sur une trame de texte, seul, à côté d'un bord
  et à plusieurs. Le refaire dès qu'on touche au temps, aux couleurs, à la taille (`EXPLOSION_MAX_PX`) ou au contraste.
- Sur une GTX 1050 Ti, zone de 900 px : 0,6 ms par image pendant l'aspiration, 1,4 à 2,2 ms pendant l'explosion ; à une densité
  de 1,5 : 1,3 et 3,1 ms au plus. Non mesuré ailleurs.
- L'interface aspirée est une image figée de 0,6 s environ. Les clics, eux, atteignent toujours les vrais éléments.
- Une page couverte de texte s'estompe nettement pendant l'aspiration : c'est le prix de la limite sur les éclairs.
- Une deuxième bobine lancée aussitôt attend son tour ; elle ne reparaît dans l'AMS qu'après son explosion.
