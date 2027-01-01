# ADR 0022 : l'Assistant peut devenir humain

Date : 2026-12-31. Statut : accepté (demande de l'utilisateur). Complète les ADR 0012, 0015, 0018 et 0020.

## Décision

- **Quand** : une fois sur dix où ses deux réacteurs sont morts, au bas de la fenêtre (ou par le bouton du panneau de développeur). Il le reste
  jusqu'à la fermeture de l'application : dans sa bulle il est une sphère, il en ressort humain. Rien n'est enregistré.
- **Corps** : un jeune homme réaliste d'une vingtaine d'années, en points de couleur, tiré de MakeHuman (CC0) par
  `scripts/human/bake_human.py`. Une surface invisible cache les points de derrière. Pendant la métamorphose, chaque point coule de la sphère.
- **Mouvements captés, pas inventés** : 17 extraits de la base CMU, réadaptés à son squelette par `scripts/human/bake_moves.py` et enchaînés en
  fondu. Le déplacement vient de la capture, donc ses pieds ne glissent pas. Seul le bras est calculé (poing, bouclier, toux). Citation demandée : `credits.ts`.
- **Il vit** : marche, court, saute, plonge à plat, fait la roue, s'accroche au bord du plateau ou s'y assied. Posé sur le plateau, il y reste même
  si la vue tourne (homographie, `plateGround.ts`). Pour rentrer, il court, saute, redevient sphère en l'air et tombe dans sa bulle.
- **Le « check »** : la souris laissée 0,6 s devant lui devient un poing, et il tape dedans.
- **Ses réacteurs s'éjectent d'abord** (`jettison.ts`) : l'un explose au loin, l'autre fait une boucle et revient sur lui.
- **Tout public : rien ne l'atteint.** Un bouclier de points (`shield.ts`) s'ouvre sur son bras, en mécanique d'éventail (moyeu, dix lames, deux
  rangs qui sortent et se verrouillent). Il se lève devant son réacteur, une bobine lancée sur lui, ou toute explosion proche (`apex-blast`).
- **Le bouclier arrête vraiment l'explosion** (`blastShield.ts`) : les bouffées s'y écrasent et partent sur les côtés, les particules s'effacent
  derrière. Les formules de l'utilisateur ne changent pas ; sans bouclier, la simulation est identique.
- **Les bobines l'intéressent** (`explorerHumanSpool.ts`, 2027-01-01). Celle qu'on tient près de lui, il la suit des yeux et tend les bras. Lancée à
  sa portée, il l'attrape à deux mains ; trop rapide ou trop loin, il lève son bouclier (`spoolCatch.ts`). Posée sur le plateau, il va la ramasser.
  Il la garde un moment, puis la rend à l'AMS. On peut la lui reprendre à tout instant, et il proteste.
- **La fumée le fait tousser**, main devant la bouche, puis il court là où l'air est propre.

## Conséquences

- Deux fichiers de plus dans l'application (corps et mouvements), lus une seule fois.
- Les bras chargés, il marche, court et saute, mais ne fait ni roue, ni accroche au plateau, ni « check ».
- Humain, il n'a plus ni panne, ni canon, ni esquive.
- Un réacteur explose au moins 1,8 s après l'autre : la limite d'éclairs tient.
- Les phrases de `humanPhrases.ts` non marquées « utilisateur » sont à valider avec lui.
- `mocap.cs.cmu.edu` ne répondait pas : les conditions d'usage viennent du fichier joint à la conversion BVH (dépôt una-dinosauria/cmu-mocap).
