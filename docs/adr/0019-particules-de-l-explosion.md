# ADR 0019 : des particules fusent des explosions

Date : 2026-12-31. Statut : accepté (demande de l'utilisateur). Complète les ADR 0015 et 0017.

## Contexte

L'explosion n'avait que du feu, de la fumée et un anneau de vapeur. L'utilisateur demande des particules qui fusent, de tailles et de
chaleurs différentes, chacune avec sa traînée de fumée, et dans toutes les directions quand la bobine explose en l'air.

## Décision

- **48 particules par explosion** (`blastSparks.ts`), beaucoup de petites et quelques gros éclats. Taille et température de départ
  sont tirées séparément ; la couleur va du blanc à l'ambre en refroidissant.
- **Directions** : réparties sur toute la sphère en plein air ; vers l'intérieur de la fenêtre à un bord.
- **Trajectoires en formules fermées** (souffle freiné par l'air, puis pesanteur) : rien n'est gardé d'une image à l'autre. Elles sont
  tirées après les bouffées, dont la physique ne change donc pas.
- **Dessin à part de la grille** (`sparkGl.ts`, `sparkVertex.glsl`, `sparkFragment.glsl`) : la grille 48³ serait bien trop grossière pour
  des traînées aussi fines et longues. Un rectangle par volute, en deux appels : derrière l'explosion, puis devant.
- **Devant l'explosion, la fumée n'apparaît qu'à la surface de la boule** (`CLEAR`) : plus près, les traînées se croisaient sur le feu.

![Particules en plein air](images/0019-particules.jpg)

## Conséquences

- **Nombre, taille et vitesse sont bornés par la limite d'éclairs.** Un premier réglage (64 particules, plus larges et plus vives)
  faisait 4 éclairs par seconde sur la mire de texte, au-delà des 3 permis. Le réglage retenu en fait 2 au pire, tous cas confondus.
  Refaire `pnpm check:photosensitivity` si l'on y touche.
- Coût : pas d'écart mesurable sur une RTX 3090 en 1920 × 1080. Non mesuré sur GTX 1050 Ti.
- Les traînées ne réagissent pas à la souris ni à l'Assistant (ADR 0018) : seule la fumée de l'explosion le fait.
