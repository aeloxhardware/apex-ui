# ADR 0018 : l'Assistant et la souris traversent la fumée des explosions

Date : 2026-12-31. Statut : accepté (demande de l'utilisateur). Complète les ADR 0012, 0015 et 0017.

## Contexte

La fumée d'une explosion ignorait ce qui passait dedans. L'utilisateur veut qu'elle réagisse à l'Assistant et à la souris « comme un
avion qui sort d'un nuage noir » : une partie seulement est entraînée, le nuage reste où il est.

## Décision

- **Un sillage, pas une attraction** (`ams/explosion/blastWake.ts`). Celui qui traverse creuse un passage qui se referme en 1,3 s, arrache
  des lambeaux qui le suivent à 62 % de sa vitesse et se dissipent en 3 s, et bouscule à peine les bouffées qu'il frôle.
- **L'Assistant n'émet pas de fumée et sa sphère ne se déforme pas** (décision de l'utilisateur, après un premier essai) : seule la fumée
  des explosions bouge. Elle passe devant lui : il y disparaît, puis en ressort.
- **Le feu n'est pas touché** : seule la fumée refroidie réagit. Sans personne dedans, l'explosion est la même au bit près.
- **Par événements** (ADR 0001) : l'Assistant dit où il est à chaque image (`apex-explorer-move`) et demande s'il est dans la fumée
  (`apex-smoke-probe`). `explosionAir.ts` n'écoute, lui et la souris, que tant qu'une explosion est à l'écran.

![Entrée, disparition et sortie du nuage](images/0018-traversee.jpg)

## Conséquences

- `pnpm check:photosensitivity -- --explosion=traversée` mesure les éclairs d'une fumée traversée sans arrêt.
- La grille compte 48 cases de côté : un lambeau ne peut pas être plus fin qu'une dizaine de pixels.
