# ADR 0012 : l'Assistant peut sortir de sa bulle

Date : 2026-12-28. Statut : accepté (demande et choix de l'utilisateur).

## Contexte

L'utilisateur veut pouvoir tirer la sphère de l'Assistant hors de sa bulle de verre : elle résiste, puis sort, devient un objet 3D
à deux propulseurs, explore l'interface en parlant, examine les modèles, propose des corrections, et rentre après 20 à 80 s.

## Décision

- **Sans modèle de langage** (choix de l'utilisateur) : les textes sont écrits dans `utils/explorer/explorerPhrases.ts` et `explorerMessages.ts`, et chaque
  remarque sur un modèle vient d'une mesure (`modelReport.ts`). Pas de voix, seulement une bulle de texte.
- **Rien ne change sans un clic.** L'Assistant montre l'outil et affiche un ou plusieurs boutons ; la correction passe par
  l'historique (Ctrl+Z). Il ne parle que du défaut le plus grave.
- **Un petit calque WebGL à lui** (260 px, 704 points de sphère dont ceux des propulseurs sortent, `components/assistant/explorer/explorerGl.ts`), qui le suit au-dessus de l'interface. Un
  second moteur Babylon aurait changé `LastCreatedScene`, et la scène principale ne passe pas devant les panneaux.
- **Des étapes** (`explorerStages.ts`) : chacune est appelée à chaque image et rend la suivante. Le corps (`explorerBody.ts`) ne
  décide de rien.
- **Vol progressif** : la poussée s'établit et retombe avec un retard ; le dernier cercle de points des propulseurs tourne avec elle.
- **Retour d'une seule courbe** (`glide`, degré 5) : elle part avec l'élan du moment et arrive au centre de la bulle à vitesse et
  accélération nulles, puis la sphère 3D se fond dans celle de la bulle.
- **Trois événements** vers la vue 3D : `apex-explorer-look`, `-scan`, `-fix`. Un quatrième, `apex-spool-threat`, précède
  `apex-spool-launch` : si la bobine lancée fonce sur lui, il l'abat et elle explose en vol.
- **Canon à rails** (`explorerCannon.ts`), en points comme lui : le calque passe à 1100 px seulement tant qu'il est sorti. La bobine
  visée est ralentie (`spoolDefence.ts`, `slowed`), sinon elle arrive avant que le canon ait poussé.
- **En main, un suivi exact** (`explorerHold.ts`) : un ressort à amortissement critique résolu exactement, 50 ms de retard au lieu de
  166, le même mouvement à tout rythme d'images. L'inclinaison vient de la vitesse, pas de l'accélération, qui change de signe à
  chaque petit geste ; elle passe par un balancement (`stepSway`) qui ne saute ni à la prise ni au lâcher. Lâché en plein geste, il
  ne garde que 320 px/s : il partait hors de la fenêtre.
- **Un regard** (`explorerGaze.ts`) : un gros point clair, tourné vers ce qu'il observe (endroit visité, trait du scanner, outil dont
  il parle, bobine visée), vers le sens du geste quand on le tient, vers l'utilisateur sinon. Il s'ouvre avec les propulseurs : dans
  la bulle, la sphère n'en a pas.
- **Rayon du scanner** (`explorerBeam.ts`, canevas 2D) : une nappe part du regard et s'arrête sur le contour du modèle à la hauteur du
  trait (`scanOutline.ts`, relevé une fois au début) ; `apex-explorer-scan` rend ce contour à chaque image (`trace`), donc le rayon
  et le trait ne se décalent jamais. Des points en reviennent. Le trait évite les faces à plat, qui s'allumaient d'un bloc.
- **Shaders préparés au survol de la bulle** (`prepareExplorer`) : les compiler à la sortie coûtait une image de 50 ms.
- **Bulle de texte à suivi souple** (`softFollow.ts`) : 12 px de jeu, puis un ressort sans dépassement.

## Conséquences

- La sphère ne sort que d'une bulle fermée. Une boîte de dialogue, un changement d'espace ou la fermeture l'interrompent.
- Il juge la trajectoire d'une bobine à l'écran : elle peut être abattue alors qu'elle se serait posée juste avant lui.
- Le rayon suit l'enveloppe convexe de chaque tranche : dans un creux du modèle, il s'arrête un peu avant la surface. Un modèle tourné
  pendant l'examen garde son ancien contour.
- Sur un très gros modèle (800 000 triangles), l'examen fige encore l'image : environ 0,1 s au début et 0,2 s à la fin.
- Un modèle dont le centre sort de la vue n'est pas examiné.
