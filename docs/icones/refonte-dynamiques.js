/* Icônes qui changent. Un seul dessin par idée : `data-e` (0, 1, 2…) porte l'état, refonte-dynamiques.css bouge les pièces.
   Chaque état se lit aussi sans couleur et sans mouvement : la forme change toujours. */
const DYNAMIQUES = [
  {
    titre: 'Ouvrir et fermer',
    lot: [
      {
        id: 'pli', nom: 'Replier une catégorie', ou: 'Réglages de Traitement, bande et panneau de Prévisualisation, arbres', avant: ['g:chevron-down', 'g:chevron-up'],
        constat: 'Trois façons différentes aujourd’hui : deux dessins échangés, une flèche tournée de 90°, une autre de −90°.',
        propose: 'Une seule flèche qui pivote : vers le bas, ouvert ; vers la droite, fermé.',
        etats: ['Ouverte', 'Repliée'], svg: S('M4.5 6.5L9 11l4.5-4.5', 'data-p="v"'),
      },
      {
        id: 'liste', nom: 'Liste déroulante', ou: 'Tous les champs à choix, Choix du tranchage, Choix de la sortie', avant: ['g:chevron-down'],
        constat: 'La flèche ne bouge pas quand la liste s’ouvre.', propose: 'Elle se retourne et passe en orange tant que la liste est ouverte.',
        etats: ['Fermée', 'Ouverte'], svg: S('M4.5 6.5L9 11l4.5-4.5', 'data-p="v"'),
      },
      {
        id: 'panneau', nom: 'Replier le panneau de gauche', ou: 'Menu Affichage', avant: [],
        constat: 'Aucune icône.', propose: 'Le volet rentre dans le bord de la fenêtre.',
        etats: ['Affiché', 'Replié'], svg: S(rect(1.5, 2.5, 15, 13)) + AF('M2 3h5v12H2z', 'data-p="volet"') + S('M7.5 2.5v13', 'data-p="bord"'),
      },
    ],
  },
  {
    titre: 'Lancer et suivre',
    lot: [
      {
        id: 'lecture', nom: 'Lecture / pause', ou: 'Bande de Prévisualisation', avant: ['g:play', 'g:pause'],
        constat: 'Deux dessins échangés d’un coup ; rien ne dit que la lecture est arrivée au bout.', propose: 'Le triangle se sépare en deux barres. Au bout, la flèche propose de recommencer.',
        etats: ['À lire', 'En lecture', 'Terminée'],
        svg: AF('M5 3.2L9.6 6L9.6 12L5 14.8Z', 'data-p="g"') + AF('M9.4 5.9L14.5 9L14.5 9L9.4 12.1Z', 'data-p="d"') + A('M3.2 6A7 7 0 1 1 2.2 10.5M2.5 2v4.2h4.2', 'data-p="fin"'),
      },
      {
        id: 'decouper', nom: 'Découper le plateau', ou: 'Bouton principal, en haut à droite', avant: [],
        constat: 'Aucune icône, alors que le bouton traverse quatre situations.', propose: 'La lame descend et laisse les couches derrière elle. Un réglage modifié après coup rend les couches pointillées.',
        etats: ['Prêt', 'En cours', 'Terminé', 'À refaire'],
        svg: S('M3.5 5.5h11v11h-11z') + S('M3.5 8.2h11M3.5 11h11M3.5 13.8h11', 'data-p="couches"') + A('M1.5 2.5h15M1.5 1v3M16.5 1v3', 'data-p="lame"') + `<g data-p="ok">${AF(ring(14, 14, 3.8), 'data-p="fond"')}<path class="n" d="M12.2 14l1.3 1.3 2.3-2.6"/></g>` + `<g data-p="perime">${AF(ring(14, 14, 3.8), 'data-p="fond"')}<path class="n" d="M14 11.8v2.3M14 15.7v.2"/></g>`,
      },
      {
        id: 'sync', nom: 'Synchroniser', ou: 'Imprimante, filaments, préréglages, mises à jour', avant: ['o:printer_sync_not', 'o:refresh'],
        constat: 'Dessin fixe : on ne sait pas si l’échange est en cours, réussi ou raté.', propose: 'Les flèches tournent pendant l’échange, puis s’arrêtent autour du résultat.',
        etats: ['Repos', 'En cours', 'Réussi', 'Échec'],
        svg: `<g data-p="tour">${S('M2.3 7A7 7 0 0 1 15 5.5M15.3 2v3.7h-3.7M15.7 11A7 7 0 0 1 3 12.5M2.7 16v-3.7h3.7')}</g>` + A('M6.3 9.2l2 2 3.5-4', 'data-p="ok"') + `<path class="r" data-p="non" d="M7 7l4 4M11 7l-4 4"/>`,
      },
      {
        id: 'enregistrer', nom: 'Enregistrer', ou: 'Barre du haut, menu Fichier', avant: ['o:topbar_save', 'o:menu_save'],
        constat: 'Identique que le projet soit enregistré ou non.', propose: 'Un point orange signale des changements ; une coche confirme, puis s’efface.',
        etats: ['À jour', 'Modifié', 'Enregistré'],
        svg: S('M14.5 15.5h-11a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1h9l3 3v9a1 1 0 0 1-1 1zM6 2.5v3h5v-3') + S('M5.5 15.5v-5h7v5', 'data-p="etiq"') + AF(ring(15, 3, 2.4), 'data-p="pt"') + A('M5.5 11l2.5 2.5 5-5.5', 'data-p="ok"'),
      },
      {
        id: 'copier', nom: 'Copier', ou: 'Édition du tracé, menus', avant: ['g:copy'],
        constat: 'Aucun retour après le clic.', propose: 'Une coche se trace sur la feuille de devant pendant une seconde.',
        etats: ['Repos', 'Copié'],
        svg: S('M4.5 11.5h-1a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v1') + S(rect(6.5, 6.5, 9, 9), 'data-p="f"') + A('M8.7 11.2l1.7 1.7 3-3.6', 'data-p="ok"'),
      },
      {
        id: 'resultat', nom: 'Message', ou: 'Conversion, découpe, alertes', avant: ['g:info', 'g:circle-check', 'g:triangle-alert', 'g:circle-x'],
        constat: 'Quatre dessins séparés, sans lien entre eux.', propose: 'Un même cercle, dont seul le signe change ; il devient triangle pour un avertissement.',
        etats: ['Information', 'Réussi', 'Attention', 'Échec'],
        svg: S(ring(9, 9, 7.5), 'data-p="rond"') + A('M9 2L16.5 15.5H1.5z', 'data-p="tri"') + A('M9 8.5v4.5M9 5.3v.2', 'data-p="i"') + A('M5.5 9.3l2.5 2.5 4.5-5', 'data-p="ok"') + A('M9 7v4M9 13.2v.2', 'data-p="att"') + `<path class="r" data-p="non" d="M6.3 6.3l5.4 5.4M11.7 6.3l-5.4 5.4"/>`,
      },
    ],
  },
  {
    titre: 'Allumer, couper, protéger',
    lot: [
      {
        id: 'verrou', nom: 'Verrouiller la plaque', ou: 'Touches du plateau ; zones d’Édition du tracé', avant: ['c:pq.verr', 'g:lock', 'g:lock-open'],
        constat: 'Défaut : sur le plateau, le cadenas reste dessiné ouvert même quand la plaque est verrouillée.', propose: 'L’anse descend et se ferme, le trou de serrure s’allume.',
        etats: ['Libre', 'Verrouillée'],
        svg: S('M6 7.5L6 4.5A3 3 0 0 1 12 4.5L12 7.5', 'data-p="anse"') + S(rect(3.5, 8.5, 11, 8)) + AF(ring(9, 12.5, 1.5), 'data-p="trou"'),
      },
      {
        id: 'imprimable', nom: 'Imprimable', ou: 'Liste des objets', avant: ['c:l.imprimable'],
        constat: 'C’est un œil, fixe : il évoque « visible », pas « imprimable », et ne change pas.', propose: 'L’objet est plein quand il sera imprimé, en pointillé et barré sinon. « En partie » sert à une sélection mélangée.',
        etats: ['Imprimé', 'Ignoré', 'En partie'],
        svg: AF(face(9, 8, 6.5, 'gauche') + face(9, 8, 6.5, 'haut') + face(9, 8, 6.5, 'droite'), 'data-p="plein"') + AF(face(9, 8, 6.5, 'gauche'), 'data-p="demi"') + S(cube(9, 8, 6.5), 'data-p="c"') + S('M1.5 16.5h15') + A('M2.5 1.5l13 13', 'data-p="barre"'),
      },
      {
        id: 'oeil', nom: 'Afficher / masquer', ou: 'Arbre de Modélisation, types de ligne', avant: ['g:eye', 'g:eye-off'],
        constat: 'Deux dessins échangés.', propose: 'La paupière se ferme vraiment.',
        etats: ['Affiché', 'Masqué'],
        svg: S('M1.5 9C4 5 6.5 4 9 4S14 5 16.5 9', 'data-p="haut"') + S('M1.5 9C4 13 6.5 14 9 14S14 13 16.5 9') + A(ring(9, 9, 2), 'data-p="iris"') + S('M4.5 12.8l-1 2M9 14v2.5M13.5 12.8l1 2', 'data-p="cils"'),
      },
      {
        id: 'son', nom: 'Sons', ou: 'Barre du haut', avant: ['g:r:sound', 'g:r:mute'],
        constat: 'Deux dessins en couleur, sur une autre grille que leurs voisins.', propose: 'Les ondes sortent du haut-parleur ; muet, elles laissent place à une croix.',
        etats: ['Actifs', 'Muets'],
        svg: S('M1.5 6.5h3l4-3.5v12l-4-3.5h-3z') + A('M11 6.5a3.5 3.5 0 0 1 0 5', 'data-p="o1"') + A('M13 4a7 7 0 0 1 0 10', 'data-p="o2"') + S('M11.5 7l4 4M15.5 7l-4 4', 'data-p="x"'),
      },
      {
        id: 'micro', nom: 'Parler à l’Assistant', ou: 'Assistant', avant: ['g:microphone'],
        constat: 'Le bouton garde le même dessin au repos, à l’écoute et en panne.', propose: 'La capsule se remplit au rythme de la voix. Le rouge est déjà celui du micro en panne.',
        etats: ['Repos', 'Écoute', 'En panne'],
        svg: `<clipPath id="cap"><path d="${rect(6.5, 1.5, 5, 9, 2.5)}"/></clipPath><g clip-path="url(#cap)">${AF('M6 1h6v10H6z', 'data-p="niveau"')}</g>` + S(rect(6.5, 1.5, 5, 9, 2.5) + 'M3.5 8.5a5.5 5.5 0 0 0 11 0M9 14v2.5M6 16.5h6') + `<path class="r" data-p="barre" d="M2.5 2.5l13 13"/>`,
      },
      {
        id: 'connexion', nom: 'Connexion à la machine', ou: 'Section Imprimante', avant: ['c:s.connex'],
        constat: 'Dessin fixe ; la fonction n’existe pas encore.', propose: 'Les arcs se succèdent pendant la recherche, puis montrent la force du signal.',
        etats: ['Hors ligne', 'Recherche', 'Faible', 'Bonne'],
        svg: S('M1.5 7a11 11 0 0 1 15 0', 'data-p="o3"') + S('M4 10a7 7 0 0 1 10 0', 'data-p="o2"') + S('M6.5 12.8a3.5 3.5 0 0 1 5 0', 'data-p="o1"') + AF(ring(9, 15.2, 1.2), 'data-p="pt"') + S('M3 2.5l12 13.5', 'data-p="barre"'),
      },
      {
        id: 'corbeille', nom: 'Supprimer', ou: 'Menus, filaments, préréglages, Modélisation', avant: ['g:trash'],
        constat: 'Rien ne distingue « survolé » de « à confirmer ».', propose: 'Le couvercle se lève au survol ; quand une confirmation est demandée, il reste ouvert et passe au rouge.',
        etats: ['Repos', 'Survol', 'À confirmer'],
        svg: S('M4 4.5l.6 11a1 1 0 0 0 1 1h6.8a1 1 0 0 0 1-1l.6-11') + S('M2.5 4.5h13M6.5 4.5v-2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2', 'data-p="couv"') + A('M7.5 7.5v6M10.5 7.5v6'),
      },
    ],
  },
  {
    titre: 'Choisir entre plusieurs modes',
    lot: [
      {
        id: 'niveau', nom: 'Simple, Avancé, Expert', ou: 'Ligne de titre de Traitement', avant: [],
        constat: 'Trois points sans icône.', propose: 'Un, deux ou trois réglages s’allument. Un seul bouton peut alors remplacer les trois points.',
        etats: ['Simple', 'Avancé', 'Expert'],
        svg: [4, 9, 14].map((y, i) => `<g data-p="l${i + 1}">${S(`M1.5 ${y}h15`)}${AF(ring([6, 12, 8][i], y, 2))}</g>`).join(''),
      },
      {
        id: 'portee', nom: 'Global / Par objet', ou: 'Ligne de titre de Traitement', avant: [],
        constat: 'Aucune icône.', propose: 'Tous les objets du plateau s’allument, ou un seul.',
        etats: ['Global', 'Par objet'],
        svg: S(rect(1.5, 1.5, 15, 15)) + AF(rect(4, 4, 4, 4, 0.5)) + AF(rect(10, 4, 4, 4, 0.5), 'data-p="u"') + AF(rect(4, 10, 4, 4, 0.5), 'data-p="u"') + AF(rect(10, 10, 4, 4, 0.5), 'data-p="u"'),
      },
      {
        id: 'axes', nom: '3 axes / 5 axes', ou: 'Multi-axes', avant: [],
        constat: 'Aucune icône.', propose: 'La buse se penche et le plateau s’incline.',
        etats: ['3 axes', '5 axes'],
        svg: `<g data-p="tete">${A('M6.5 1.5h5v4L10 8.5H8L6.5 5.5z')}</g><g data-p="plat">${S('M3.5 12.5h11M9 12.5v3')}</g>` + S('M4.5 16.5h9') + A('M13 2.5c1.8.8 2.8 2.2 3 4M15 5.5l1.1 1.2 1-1.3', 'data-p="arc"'),
      },
      {
        id: 'couches', nom: 'Mode de tranchage', ou: 'Multi-axes', avant: [],
        constat: 'Aucune icône.', propose: 'Les couches planes se courbent pour suivre la forme.',
        etats: ['Planes', 'Courbes'],
        svg: ['4.5', '8.5', '12.5'].map((y, i) => (i === 1 ? A : S)(`M1.5 ${y}C5 ${y} 13 ${y} 16.5 ${y}`, `data-p="k${i}"`)).join('') + S('M1.5 16.5h15'),
      },
      {
        id: 'perspective', nom: 'Perspective / orthogonale', ou: 'Menu Affichage, repère de vue', avant: ['g:axes-relative'],
        constat: 'Sans icône dans le menu ; un repère d’axes, sans rapport, dans Printbed.', propose: 'La face du fond rétrécit ou garde sa taille.',
        etats: ['Perspective', 'Orthogonale'],
        svg: S('M2.5 6.5h9v9h-9z') + A('M8 3.5L14.5 3.5L14.5 10L8 10Z', 'data-p="fond"') + A('M2.5 6.5L8 3.5M11.5 6.5L14.5 3.5M11.5 15.5L14.5 10M2.5 15.5L8 10', 'data-p="fuite"'),
      },
      {
        id: 'repere', nom: 'Repère absolu / relatif', ou: 'Boîtes Déplacement et Rotation', avant: ['g:axes-absolute', 'g:axes-relative'],
        constat: 'Deux dessins proches, difficiles à distinguer à 16 px.', propose: 'Les axes restent droits avec la machine, ou tournent avec l’objet.',
        etats: ['Absolu', 'Relatif'],
        svg: S('M1.5 16.5h15') + `<g data-p="obj">${S('M6.5 6.5h6v6h-6z')}</g><g data-p="ax">${A('M4 14.5V2.5M2.5 4L4 2.5 5.5 4M4 14.5h12M14.5 13l1.5 1.5-1.5 1.5')}</g>`,
      },
      {
        id: 'temps', nom: 'Temps normal / silencieux', ou: 'Prévisualisation', avant: ['c:z.temps'],
        constat: 'Une horloge fixe, quel que soit le mode.', propose: 'L’horloge se mue en croissant de lune.',
        etats: ['Normal', 'Silencieux'],
        svg: S(ring(9, 9, 7.5), 'data-p="rond"') + A('M9 4.5V9l3 2', 'data-p="aig"') + A('M12.5 13.5A7 7 0 0 1 7 2.8a7 7 0 1 0 8.5 8.7 5 5 0 0 1-3 2z', 'data-p="lune"'),
      },
      {
        id: 'filtre', nom: 'Filtrer les filaments', ou: 'Choix des filaments', avant: ['g:filter-plus', 'g:filter-check', 'g:filter-x'],
        constat: 'Trois icônes pour un même entonnoir.', propose: 'L’entonnoir ne bouge pas ; il se remplit quand un filtre agit.',
        etats: ['Aucun filtre', 'Inclut', 'Exclut'],
        svg: AF('M4 5h9l-3.5 4.5v4.5h-2V9.5z', 'data-p="plein"') + S('M1.5 2.5h14l-5 6.5v5l-4 2V9z') + A('M14.5 11v5M12 13.5h5', 'data-p="plus"') + A('M11.5 13.5l1.8 1.8 3.2-3.8', 'data-p="ok"') + A('M12.5 11.5l4 4M16.5 11.5l-4 4', 'data-p="x"'),
      },
    ],
  },
  {
    titre: 'Attendre un clic dans la vue',
    lot: [
      {
        id: 'viser', nom: 'Inspecter un point, placer un nœud', ou: 'Prévisualisation, Édition', avant: ['g:crosshair'],
        constat: 'La même mire sert aussi à « Ajuster la vue ». Rien ne montre que l’outil attend un clic.', propose: 'La mire se resserre en boucle tant qu’elle attend, puis garde le point pris.',
        etats: ['Repos', 'Attend un clic', 'Point pris'],
        svg: S(ring(9, 9, 5)) + `<g data-p="mire">${S('M9 1.5v4M9 12.5v4M1.5 9h4M12.5 9h4')}</g>` + AF(ring(9, 9, 1.8), 'data-p="pt"'),
      },
      {
        id: 'poser', nom: 'Poser sur une face', ou: 'Barre d’outils', avant: ['c:t.poser'],
        constat: 'Actif, l’outil attend qu’on choisisse une face, sans que l’icône le montre.', propose: 'La face à choisir clignote, puis la pièce se pose.',
        etats: ['Repos', 'Attend une face', 'Posée'],
        svg: S('M1.5 16.5h15') + `<g data-p="piece">${S('M4.5 5L11 2.5l3.5 8-6.5 2.5z')}${A('M4.5 5l3.5 8', 'data-p="face"')}</g>`,
      },
      {
        id: 'mesurer', nom: 'Mesurer', ou: 'Barre d’outils', avant: ['c:t.mesurer'],
        constat: 'Dessin fixe pendant toute la mesure.', propose: 'Les deux repères s’allument l’un après l’autre, puis la cote apparaît.',
        etats: ['Repos', 'Premier point', 'Mesuré'],
        svg: S('M3.5 3.5v11M14.5 3.5v11') + S(ring(3.5, 9, 1.5), 'data-p="v1"') + S(ring(14.5, 9, 1.5), 'data-p="v2"') + AF(ring(3.5, 9, 2), 'data-p="p1"') + AF(ring(14.5, 9, 2), 'data-p="p2"') + A('M5.5 9h7', 'data-p="cote"'),
      },
      {
        id: 'ajuster', nom: 'Ajuster la vue', ou: 'Repère de vue', avant: ['c:w.ajuster'],
        constat: 'Partage la mire de l’inspection.', propose: 'Les coins se referment sur l’objet au moment du clic.',
        etats: ['Repos', 'Cadré'],
        svg: `<g data-p="c1">${S('M1.5 5V1.5H5')}</g><g data-p="c2">${S('M13 1.5h3.5V5')}</g><g data-p="c3">${S('M16.5 13v3.5H13')}</g><g data-p="c4">${S('M5 16.5H1.5V13')}</g>` + A(cube(9, 9, 4)),
      },
      {
        id: 'orbite', nom: 'Vue orbitale', ou: 'Repère de vue', avant: ['c:w.orbite'],
        constat: 'Même dessin, allumée ou non.', propose: 'Le satellite tourne tant que la vue tourne.',
        etats: ['Éteinte', 'Active'],
        svg: S(ring(9, 9, 2.5)) + `<g data-p="orb">${S('M15.3 5.5A7.3 7.3 0 1 1 12.5 2.6')}${AF(ring(14.3, 3.8, 1.7))}</g>`,
      },
    ],
  },
  {
    titre: 'Signaler un état',
    lot: [
      {
        id: 'recherche', nom: 'Chercher', ou: 'Réglages, objets, accès rapide', avant: ['o:search', 'g:search'],
        constat: 'Il faut vider le champ à la main.', propose: 'Dès qu’on écrit, la loupe devient la croix qui efface.',
        etats: ['Vide', 'Texte saisi', 'Rien trouvé'],
        svg: S(ring(7.5, 7.5, 5.5), 'data-p="verre"') + S('M11.5 11.5L16.5 16.5', 'data-p="manche"') + A('M4.5 4.5l9 9M13.5 4.5l-9 9', 'data-p="x"') + A('M5 7.5h5', 'data-p="rien"'),
      },
      {
        id: 'retour', nom: 'Rétablir un réglage', ou: 'Réglages du moteur, préréglage de Traitement', avant: ['g:rotate-ccw', 'c:s.preregeff'],
        constat: 'Le préréglage utilise la flèche d’« Annuler », qui fait autre chose.', propose: 'Un simple point quand la valeur est celle d’origine ; la flèche apparaît dès qu’elle change.',
        etats: ['D’origine', 'Modifiée'],
        svg: AF(ring(9, 9, 1.6), 'data-p="pt"') + `<g data-p="fl">${A('M3.2 6A7 7 0 1 1 2.2 10.5M2.5 2v4.2h4.2')}</g>`,
      },
      {
        id: 'annuler', nom: 'Annuler', ou: 'Barre du haut ; « Rétablir » est son miroir', avant: ['o:topbar_undo'],
        constat: 'Pas de retour au clic.', propose: 'Pâle quand il n’y a rien à annuler ; la flèche recule d’un cran à chaque clic.',
        etats: ['Rien à annuler', 'Possible', 'Clic'],
        svg: `<g data-p="fl">${S('M6.5 15.5h5a4.5 4.5 0 0 0 0-9H2.5')}${A('M6 3L2.5 6.5 6 10')}</g>`,
      },
      {
        id: 'reparer', nom: 'Réparer le modèle', ou: 'Liste des objets', avant: ['c:l.reparer'],
        constat: 'C’est le triangle d’alerte, déjà pris par les avertissements.', propose: 'Le maillage a un trou ; réparé, il se referme.',
        etats: ['Sain', 'À réparer', 'Réparé'],
        svg: S(hex(9, 9, 7.5) + 'M2.5 5.25L9 9M9 9v7.5') + S('M9 9l6.5-3.75', 'data-p="arete"') + AF('M9 9l6.5-3.75v7.5L9 16.5z', 'data-p="trou"') + A('M10.5 10.5l1.5 1.5 2.5-3.5', 'data-p="ok"'),
      },
      {
        id: 'aretes', nom: 'Arêtes du modèle en noir', ou: 'Repère de vue', avant: ['g:box-solid', 'g:box-edges'],
        constat: 'Change déjà, par échange de deux dessins.', propose: 'Les arêtes se tracent sur le même cube plein.',
        etats: ['Sans', 'Avec'],
        svg: SF(hex(9, 9, 7.5), 'data-p="corps"') + A(cube(9, 9, 7.5), 'data-p="ar"'),
      },
    ],
  },
];

/* Interrupteurs du menu Affichage et de Prévisualisation : même règle pour tous, l'orange n'apparaît qu'allumé. */
const INTERRUPTEURS = ['v.grille', 'v.axes', 'v.etiq', 'v.volcol', 'v.surpl', 'v.contour', 'v.filaire', 'v.rayonsx', 'v.coupe', 'v.focus', 'v.masse', 'v.realiste', 'v.4k', 'v.autopersp', 'z.portee', 'z.unecouche', 'z.buse', 'z.tete'];

/* Icônes qui montrent la valeur du réglage qu'elles accompagnent. `dessin(v)` reçoit la valeur. */
const lignes = (pas, de, a, trace) => {
  const out = [];
  for (let y = de; y <= a + 0.01; y += pas) out.push(trace(f(y)));
  return out.join('');
};
const MOTIFS = {
  Lignes: lignes(3, -9, 15, (x) => `M${x} 15.5L${x + 12} 3.5`),
  Grille: lignes(4, 3.5, 15, (x) => `M${x} 2v14M2 ${x}h14`),
  Gyroïde: lignes(4, 5, 14, (y) => `M1.5 ${y}c1.9-3.5 3.1-3.5 5 0s3.1 3.5 5 0 3.1-3.5 5 0`),
  Alvéoles: [[5.5, 4.5], [12.5, 4.5], [9, 10.5], [2, 10.5], [16, 10.5], [5.5, 16.5], [12.5, 16.5]].map(([x, y]) => hex(x, y, 4)).join(''),
};
const CADRE = S(rect(1.5, 1.5, 15, 15));
const dansCadre = (d, id) => `<clipPath id="${id}"><path d="M2 2h14v14H2z"/></clipPath><g clip-path="url(#${id})">${A(d)}</g>${CADRE}`;
const VALEURS = [
  { nom: 'Hauteur de couche', min: 0.08, max: 0.32, pas: 0.04, v: 0.2, dit: (v) => `${v.toFixed(2).replace('.', ',')} mm`, avant: 'o:param_layer_height', dessin: (v) => S('M1.5 1.5v15') + A(lignes(1.4 + (v - 0.08) * 14, 1.5, 16.5, (y) => `M4.5 ${y}h12`)) },
  { nom: 'Nombre de parois', min: 1, max: 5, pas: 1, v: 3, dit: (v) => `${v}`, avant: 'o:param_wall', dessin: (v) => S('M1.5 1.5h15v15h-15z') + A(Array.from({ length: v }, (_, i) => `M${3 + i * 1.5} ${3 + i * 1.5}h${12 - i * 3}v${12 - i * 3}h${i * 3 - 12}z`).slice(0, 4).join('')) + (v > 4 ? AF('M8.5 8.5h1v1h-1z') : '') },
  { nom: 'Densité de remplissage', min: 5, max: 100, pas: 5, v: 20, dit: (v) => `${v} %`, avant: 'o:param_infill', dessin: (v) => dansCadre(lignes(Math.max(1, 8 - Math.sqrt(v) * 0.7), -14, 17, (x) => `M${x} 16.5L${x + 15} 1.5`), 'v-dens') },
  { nom: 'Motif de remplissage', choix: Object.keys(MOTIFS), v: 2, avant: '', dessin: (v) => dansCadre(Object.values(MOTIFS)[v], 'v-motif') },
  { nom: 'Coques pleines', min: 0, max: 5, pas: 1, v: 3, dit: (v) => `${v} couches`, avant: 'o:param_shell', dessin: (v) => CADRE + AF(Array.from({ length: v }, (_, i) => `M2 ${2 + i * 1.6}h14v1h-14zM2 ${15 - i * 1.6}h14v1h-14z`).join('')) },
  { nom: 'Supports', choix: ['Aucun', 'Normaux', 'Arborescents'], v: 1, avant: 'o:param_support', dessin: (v) => S('M1.5 16.5h15M2.5 16.5v-14h13v4h-8v10') + A(['', 'M10 16.5v-10M12.5 16.5v-10M15 16.5v-10', 'M12.5 16.5v-4M12.5 12.5L9.5 6.5M12.5 12.5l2.5-6M12.5 12.5v-6'][v]) },
  { nom: 'Position de la couture', choix: ['Alignée', 'À l’arrière', 'Aléatoire'], v: 0, avant: 'o:param_seam', dessin: (v) => S('M3.5 3.5a5.5 2 0 1 0 11 0a5.5 2 0 1 0-11 0v11a5.5 2 0 0 0 11 0v-11') + (v === 1 ? A('M9 1.5v-.01M9 6.5v9', 'stroke-dasharray="1 2"') : AF((v === 0 ? [[6, 7.5], [6, 10], [6, 12.5], [6, 15]] : [[5.5, 7.5], [11.5, 9], [7.5, 11.5], [12.5, 13.5]]).map(([x, y]) => ring(x, y, 0.9)).join(''))) },
  { nom: 'Filament restant', min: 0, max: 100, pas: 5, v: 60, dit: (v) => (v ? `${v} %` : 'vide'), avant: 'o:filament', dessin: (v) => S(ring(9, 9, 7.5)) + (v ? `<circle class="a" cx="9" cy="9" r="${f(2 + v * 0.0225)}" style="stroke-width:${f(v * 0.045)}"/>` : '') + S(ring(9, 9, 1.7)) },
  { nom: 'Température', min: 20, max: 260, pas: 10, v: 200, dit: (v) => `${v} °C`, avant: 'o:monitor_nozzle_temp', dessin: (v) => S('M6.5 10.5v-7a2.5 2.5 0 0 1 5 0v7a4 4 0 1 1-5 0z') + AF(ring(9, 13.5, 2)) + A(`M9 13V${f(11.5 - (v - 20) / 30)}`, 'style="stroke-width:2"') },
  { nom: 'Vitesse de lecture', choix: ['×1', '×10', '×50', '×200'], v: 1, avant: '', dessin: (v) => S('M2.8 14.5a7.5 7.5 0 1 1 12.4 0') + `<g style="transform:rotate(${[-95, -35, 30, 95][v]}deg);transform-origin:9px 10.5px;transition:transform .3s">${A('M9 10.5V5.5')}</g>` + AF(ring(9, 10.5, 1.3)) },
];
