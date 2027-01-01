# ADR 0020 : l'Assistant peut tomber en panne

Date : 2026-12-31. Statut : accepté (demande de l'utilisateur). Complète les ADR 0012 et 0018.

## Décision

- **70 % de risque de panne à chaque passage dans la fumée** (`SMOKE_RISK`, choix de l'utilisateur) ; sinon, un raté sans suite.
  **Entièrement recouvert : 90 %**, dont 25 % où les deux propulseurs lâchent ensemble (75 % d'abord, réduit par l'utilisateur) et 65 % où un seul lâche (`COVERED_RISK`). À l'air
  libre, le risque est d'environ 7 % par promenade. La panne se déclare à la sortie du nuage, où elle se voit, ou après 5 s dedans s'il n'y a pas d'issue. Un propulseur lâche, ou les deux ; le plus encrassé lâche plus souvent.
- **Pris dans la fumée, il se sauve** (`utils/explorer/smokeRefuge.ts`, `explorerFlee.ts`), presque deux fois plus vite qu'en promenade, par la
  sortie la plus proche d'où sa chute se verra jusqu'au bas de la fenêtre ; en panne, son élan finit de l'écarter du nuage. Cela interrompt
  un examen ou une question, pas un retour à la bulle. Tenu à la souris, il attend d'être lâché.
- **Un scénario écrit d'avance** (`utils/explorer/engineTrouble.ts`, pur et testé), joué par `assistant/explorer/explorerTrouble.ts` :
  1. la panne : le propulseur avale de la fumée (1 s), sa flamme bleue clignote (1,35 s), il recrache des flammes (1,35 s), puis
     s'éteint, et la chute commence ; trois éclairs par seconde au plus ; l'autre peut lâcher à son tour.
     Avec un seul propulseur, il part dans tous les sens comme un ballon qui se dégonfle ; avec aucun, il tombe ;
     À chaque hoquet (`utils/explorer/engineAgony.ts`, `explorerPuffs.ts`), ses bandes d'anneaux s'ouvrent l'une
     après l'autre, tournent d'un cran et se referment, d'un mouvement de machine (vitesse constante, butées franches) ; parfois le
     propulseur entier s'écarte sur un bras et revient par crans. Il crache de la fumée, et environ une fois sur deux une flamme orange volumétrique qui refroidit en fumée. La sphère, elle,
     ne se déforme pas, et rien ne sort hors panne ;
     Un simple raté fait deux de ces hoquets ;
     Mort, il ne crache plus que de la fumée ;
  2. zéro, une ou deux relances ratées ;
  3. ce qui le sauve : relance, secousse, feuille morte, recul du canon, rebond sur le bord, retour de travers sur un seul propulseur, ou
     démontage (75 % des pannes d'un seul réacteur, 10 % des pannes des deux, `REBUILD_RISK`, choix de l'utilisateur ; soit environ 43 % des
     passages entièrement recouverts et 40 % des autres) : le réacteur s'éloigne, grossit, s'ouvre en vue éclatée (40 pièces), se remonte et repart. Démonté, il ne
     pousse plus, et l'autre baisse sa poussée : l'Assistant tombe. Il monte donc d'abord en haut de la fenêtre (sauf sans aucun propulseur) (`utils/explorer/engineTeardown.ts`, pièces dans `explorerJet.ts`) ;
  4. le soulagement ; après un démontage, chaque réacteur remonté crache pendant 3,4 s un jet de flammes volumétriques arc-en-ciel, continu et sans
     fumée (un seul ruban à six bandes de couleur, `utils/explorer/rainbowJet.ts`, et non des bouffées séparées), avec ses propres phrases. S'il parle de trésor, des pièces d'or jaillissent six fois sur dix (`COIN_RISK`,
     `utils/explorer/coinShower.ts`, dessinées par `explorerCoins.ts`). Puis la promenade reprend, ou il rentre se faire réviser.
- **Une fois sur dix, quand les deux réacteurs sont morts, rien ne repart** : au bas de la fenêtre, il éjecte ses réacteurs et devient humain (ADR 0022).
  Un bouton du panneau de développeur le provoque.
- **L'utilisateur peut le sauver** : le rattraper à la souris, ou l'éventer en agitant la souris près de lui.
- **Au bas de la fenêtre, il rebondit** au lieu de ralentir, de moins en moins haut ; il ne passe jamais dessous : la descente est une part de la hauteur qui lui reste, et une solution est toujours prévue.
- **Il n'est pas servile** (demande de l'utilisateur) : il râle, refuse, tient les comptes (« tu me devras 10 millions de points »).
- **Au rythme de la lecture** : chaque temps dure ce qu'il faut pour lire sa phrase. 160 phrases environ (`troublePhrases.ts`), à valider avec
  l'utilisateur.
- **Panneau de développeur** (Ctrl + Alt + D, `components/dev/`, valeur « dev » activée seulement) : éteint le réacteur gauche, le droit ou les deux
  (`apex-explorer-break`, `explorerForce.ts`). Dans sa bulle, il sort seul et monte d'abord ; l'autre réacteur ne lâche pas à son tour (`alone`).
  Un curseur règle les chances de démontage d'un seul réacteur éteint, pour les pannes du panneau seulement (75 % par défaut).
  La panne demandée se joue même si le système réduit les animations.

## Conséquences

- Pas de panne en main, pendant un examen, devant un choix à faire ni pendant le retour : elle attend qu'il soit libre.
- En promenade, il préfère les endroits sans fumée.
- En panne, il ne tire pas sur les bobines et ne les esquive pas.
- « Réduire les animations » (réglage du système) : aucune panne.
