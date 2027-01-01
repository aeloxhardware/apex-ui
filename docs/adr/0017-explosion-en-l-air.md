# ADR 0017 : en l'air, une explosion sans base

Date : 2026-12-31. Statut : accepté (demande de l'utilisateur). Complète l'ADR 0015.

## Contexte

Une bobine explose en pleine fenêtre quand l'Assistant l'abat en vol, ou quand elle tombe du plateau en restant visible. Elle y
faisait le même champignon qu'à un bord : un pied, une base étalée et des braises au sol, alors qu'il n'y a pas de sol.

## Décision

- **Deux formes, un seul moteur.** `BlastPlace.wall` choisit : à un bord, le champignon de l'ADR 0015, inchangé ; en plein air, une
  boule de 63 bouffées en trois couches autour du point d'impact (`SHELLS`, `blastSimulation.ts`). Rien à choisir pour l'appelant.
- **La boule reste en l'air** : la suie y pèse 0,12 fois son poids (`AIR_FALL`) et se dissipe en suspension ; le vortex du champignon est
  coupé (`AIR_SWIRL`), car il pinçait le bas de la boule et lui refaisait un pied.
- **L'anneau de vapeur ceint le milieu de la boule** au lieu du chapeau (`vaporAt`).
- Durée, couleurs, taille, aspiration et shaders sont ceux de l'ADR 0015.

![De l'aspiration à la dissipation, en plein air](images/0017-explosion-en-l-air.jpg)

## Conséquences

- Une boule née tout près du bas de la fenêtre s'y appuie encore : le bas reste un sol.
- `pnpm check:photosensitivity -- --explosion=pleine` mesure ses éclairs, seule et à trois de suite.
