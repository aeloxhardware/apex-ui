# 0016 — Le rideau d'attente dans son propre processus

Date : 2026-12-28. Décision de l'utilisateur : « le rideau ne plante JAMAIS, en tant que processus séparé, avec des limites
strictes ».

## Contexte

Le rideau vivait dans la page d'Apex. Seules ses tuiles étaient peintes par un Worker : texte, barre, minuteries et
affichage partageaient le fil et le processus GPU de l'interface, donc tout calcul lourd le figeait.

## Décision

Application de bureau : un second processus Electron (`electron/curtain-process.cjs`), avec son propre processus GPU,
préchauffé au lancement, pose une fenêtre transparente sur Apex sous les barres du haut. La page lui dit seulement
`play` et `out` ; il enchaîne seul tuiles, texte et barre.

Limites (`electron/curtain-limits.cjs`, vérifiées par test) :

- page sans Node ni préchargement, bac à sable, aucune requête réseau ;
- la page du rideau ne fait rien d'autre que le dessiner (`electron/curtain-page.mjs`) ;
- tas JavaScript 64 Mo, mémoire totale 800 Mo (mesurée : environ 200 Mo), au-delà il est relancé ;
- battement de cœur 500 ms, silence toléré 2 s (un blocage du processus principal ne compte pas) ;
- 3 relances par minute, ensuite le rideau de la page reprend la main ;
- levé 10 minutes au plus ; priorité au-dessus de la normale.

`pnpm check:curtain` bloque 3 s le processus principal et la page : mesuré 198 à 199 images, 17 ms au plus entre deux.

## Apparence (2026-12-29)

Une première version imitait les tuiles en CSS et s'en écartait (carrés visibles, dégradé et texte décalés). Demande de
l'utilisateur : identique à l'ancien au pixel près. Les deux rideaux partagent donc le même dessin
(`electron/veil/tiles.mjs`, repris par `src/utils/veilTimeline.ts`), et les tuiles sont peintes dans un canevas : c'est un
script qui les cadence, seul dans son processus. Texte et barre restent en CSS.

## Conséquences et limites

- « Jamais » n'est pas démontrable : la carte graphique et Windows restent partagés (pilote relancé, mémoire épuisée).
- Le flou d'entrée reste dessiné par la page : il peut s'arrêter en route si elle se bloque, sous les tuiles.
- Si le processus principal est bloqué, l'ordre de lever ou de baisser arrive en retard ; l'animation, elle, continue.
- Le rideau de fermeture et le navigateur gardent l'ancien rideau.
