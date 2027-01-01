# ADR 0011 : une bobine peut sortir de l'AMS

Date : 2026-12-28. Statut : accepté (demande et choix de l'utilisateur).

## Contexte

Une bobine glissée restait dans le boîtier de l'AMS. L'utilisateur veut pouvoir l'en sortir : une infobulle le taquine, la bobine
lâchée ou lancée traverse la fenêtre et explose au bord, ou tombe en 3D sur le plateau si sa trajectoire l'y mène, puis revient
dans l'AMS.

## Décision

- **La bobine ne quitte jamais les données.** `amsStore` la garde, seul son emplacement s'affiche vide. Filament actif, découpe,
  annulation et enregistrement ne voient rien. L'objet 3D est un décor : hors de `modelsRef`, donc ni découpé, ni exporté, ni listé.
- **Un petit store de module**, `components/ams/spoolTrips.ts`, dit où en est chaque bobine sortie : `held` (en main), `thrown`
  (en vol, en 2D), `away` (dans la vue 3D), `carried` (dans les bras de l'Assistant humain, ADR 0022), `docking` et `returning` (retour).
- **Un calque unique**, `SpoolOutLayer`, monté dans `Index.tsx` et non dans un thème : il survit au changement de thème et à la
  fermeture du panneau de l'AMS. Il écoute lui-même le pointeur, ce qui permet de reprendre la bobine depuis la vue 3D.
- **Trois événements** relient l'AMS et la vue 3D : `apex-spool-launch` (la vue répond tout de suite par `accept`, si le plateau est
  atteignable), `apex-spool-grab`, `apex-spool-gone`.
- **Trajectoire d'abord en pixels** (`utils/spoolToss.ts`). Le vol 3D est la même trajectoire, reprojetée à une profondeur qui glisse
  jusqu'au point d'impact (`viewport/spoolApproach.ts`) : le passage de la 2D à la 3D ne se voit pas, en perspective comme sans.
  La taille 3D est celle de la bobine à l'écran (choix de l'utilisateur), plafonnée à 45 % du plateau.
- **Un corps rigide écrit pour l'occasion** (`viewport/spoolBody.ts`, un cylindre) plutôt qu'un moteur physique : aucune dépendance,
  aucun coût quand rien ne tombe, et des tests sans scène.
- **L'explosion ne dépend que du temps et d'une graine** : le dépôt peut la rejouer et mesurer ses éclairs
  (`pnpm check:photosensitivity`). Le dessin à plat d'origine a été remplacé par une explosion en volume (ADR 0013, puis 0015).

## Conséquences

- La bobine heurte la **boîte englobante** des modèles, pas leur surface : sur une pyramide, elle peut s'arrêter à côté de la pente.
  La surface exacte coûterait trop cher par image sur les gros maillages.
- Un changement d'espace ou un nouveau projet range aussitôt les bobines sorties.
- « Réduire les animations » (réglage du système) : la bobine revient en glissant, sans vol ni explosion.
- Agrandir l'explosion (`SCALE`, `explosionTimeline.ts`) demande de refaire la mesure des éclairs.
