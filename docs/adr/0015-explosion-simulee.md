# ADR 0015 : explosion simulée, d'après la simulation de l'utilisateur

Date : 2026-12-28. Statut : accepté (demande de l'utilisateur, archive `trou-de-ver-simulation.zip`). Remplace le rendu de
l'explosion et de l'aspiration de l'ADR 0013 ; la capture de la fenêtre et le canevas unique décrits là-bas restent. En plein air, la
forme est celle de l'ADR 0017.

## Contexte

L'explosion de l'ADR 0013 était un volume dessiné par formules. L'utilisateur fournit une simulation physique, réglée à l'image sur
une vidéo : l'interface tirée en ligne droite vers le bord, puis un champignon de feu, de fumée grise et de vapeur, qui retombe et
se dissipe. Elle était faite pour un fond d'essai et un clic sur un bord ; il s'agit de la jouer dans Apex.

## Décision

- **La physique et le rendu sont repris tels quels** : `blastSimulation.ts` (67 bouffées), `blastGrid.ts` (grille 48³),
  `blastNoise.ts`, `blastVolume.glsl`. Le portage de la physique a été comparé à l'original : mêmes nombres au bit près. Seul ajout,
  la boîte de la grille ne change que par crans (`NOTCH`) : sinon la fumée au sol scintille.
- **Réglages choisis par l'utilisateur** (panneau de sa simulation) : gravité 1, poussée de la chaleur 0,6, durée du feu 1,
  dissipation à partir de 7,95 s en 8,2 s (16 s en tout), anneau de vapeur 1,15, finesse 1 ; puis taille réduite à 0,7.
- **L'interface déformée reste vivante** (`interfaceFilm.ts`, `electron/live-ui.cjs`) : dès qu'une bobine est prise, la page se filme
  elle-même, restreinte à `body` (capture d'élément de Chromium). La bobine et l'explosion sont posées à côté de `body`, donc hors du
  film. Electron n'accorde à la page que sa propre image, après un geste. Le film démarre en une seconde environ ; une bobine lancée
  plus tôt montre d'abord une photo, remplacée par le film dès qu'il est là. Il s'arrête quand toutes les bobines sont rentrées.
- **Apex apporte** aussi l'image de la fenêtre (canal `apex:capture-ui-pixels`), la bobine avalée, les explosions multiples, le tir en
  pleine fenêtre (jet vers le haut, sans bord) et l'arrêt au changement d'espace.
- **Écarts avec la simulation, tous imposés par la limite d'éclairs (WCAG 2.3.1)** ; telle quelle, elle en faisait 10 à 50 par seconde :
  - champignon haut de 75 % du petit côté de la fenêtre au plus, au lieu de 85 % (52,5 % depuis la réduction demandée) ;
  - le feu se fond 0,22 s dans ses images précédentes (`blastSettle.glsl`), la fumée 0,08 s, le halo et l'anneau de vapeur sont plus lents ;
  - le rouge saturé devient ambre (`blastFinal.glsl`) ;
  - pendant l'aspiration, chaque point s'écarte peu de son fond : les textes grisent (`pull.glsl`). L'interface ne bouge qu'une fois
    ses contrastes calmés, même si son image arrive en retard ;
  - 1,8 s au moins entre deux allumages, et une explosion encore en feu s'efface quand une autre se prépare.
- **Cartes modestes** : volume calculé une image sur deux après 3 s, et jamais plus de 1920 × 1080 points. L'anneau de vapeur reste
  fin avant son départ : épais et invisible, il coûtait 50 à 80 ms par image à l'allumage, contre 3 à 5.

![De l'aspiration à la dissipation](images/0015-explosion.jpg)

## Conséquences

- `pnpm check:photosensitivity` joue le vrai moteur en pleine fenêtre 1920 × 1080 : 2 éclairs par seconde au pire. Le refaire dès qu'on
  touche au temps, aux couleurs, à la taille ou aux contrastes.
- GTX 1050 Ti, 1920 × 1080, application réelle : environ 59 images par seconde pendant tout l'effet, sans image lente du lancer à
  l'allumage (trois essais) ; le film ne coûte rien de mesurable. Avant la réduction de taille, deux explosions à la fois demandaient
  jusqu'à 30 ms par image. Non mesuré ailleurs.
- La fumée est grise : elle ne prend plus la couleur de la bobine.
- Elle couvre une partie de l'interface pendant une quinzaine de secondes ; les clics la traversent.
