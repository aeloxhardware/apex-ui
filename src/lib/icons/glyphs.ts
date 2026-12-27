/**
 * Tracés des icônes d'Apex (charte : `docs/CHARTE_ICONES.md`).
 *
 * Chaque glyphe tient dans une grille 24 × 24 et se compose d'au plus deux tracés qui ne se recouvrent jamais :
 *  - `d`     : le trait (contour ouvert, épaisseur 2, extrémités coupées net, angles adoucis) ;
 *  - `solid` : la facette pleine (remplie, sans trait : ses angles adoucis sont dans le tracé).
 * Un seul tracé par nature : peinte à moins de 100 % d'opacité, l'icône ne montre aucune surépaisseur aux croisements.
 *
 * Signature reprise du logo Apex : un contour fermé reste OUVERT en bas à gauche (« la coupe »), comme le ruban du
 * triangle. Les formes pleines et les facettes inclinées viennent des emblèmes Element.
 */
export interface ApexGlyph {
  d?: string;
  solid?: string;
}

/** Pastille pleine de rayon `r`. */
const dot = (cx: number, cy: number, r = 1.75): string => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** Anneau complet de rayon `r` (petits cercles : trop petits pour porter la coupe). */
const ring = (cx: number, cy: number, r: number): string => `M${cx} ${cy - r}a${r} ${r} 0 1 0 0 ${2 * r}a${r} ${r} 0 0 0 0 ${-2 * r}z`;

const round = (n: number): number => Math.round(n * 100) / 100;

/** Polygone plein aux angles adoucis (rayon `r`), pour les facettes : un remplissage n'a pas de trait pour les arrondir. */
const facet = (points: [number, number][], r = 1): string => {
  const toward = ([ax, ay]: [number, number], [bx, by]: [number, number]): string => {
    const k = r / Math.hypot(bx - ax, by - ay);
    return `${round(ax + (bx - ax) * k)} ${round(ay + (by - ay) * k)}`;
  };
  const corners = points.map((p, i) => {
    const before = points[(i + points.length - 1) % points.length] ?? p;
    const after = points[(i + 1) % points.length] ?? p;
    return `${toward(p, before)}Q${p[0]} ${p[1]} ${toward(p, after)}`;
  });
  return `M${corners.join('L')}z`;
};

// Formes de base partagées, toutes ouvertes en bas à gauche.
const CIRCLE = 'M8.2 20.16A9 9 0 1 0 3.84 15.8';
const FRAME = 'M9.5 20H18a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8.5';
const TRIANGLE = 'M4.6 16.6 12 4l8.75 15.5H9';
const CUBE = 'M3.8 13.5V7.25L12 2.5l8.2 4.75v9.5L12 21.5 7.7 19M3.8 7.25 12 12l8.2-4.75M12 12v9.5';
const EYE = 'M7 17c1.6 1 3.3 1.5 5 1.5 3.5 0 7-2 9.5-6.5C19 7.5 15.5 5.5 12 5.5S5 7.5 2.5 12';
const FUNNEL = 'M3.5 4.5h13L11.5 11v6.5l-3 1.5V11z';
const BRACKETS = 'M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16';

export const GLYPHS = {
  // Navigation et commandes élémentaires
  x: { d: 'M6 6l12 12M18 6 6 18' },
  check: { d: 'M4.5 12.5l5 5L19.5 7' },
  'chevron-right': { d: 'M9 5.5l6.5 6.5L9 18.5' },
  'chevron-left': { d: 'M15 5.5 8.5 12l6.5 6.5' },
  'chevron-down': { d: 'M5.5 9l6.5 6.5L18.5 9' },
  'chevron-up': { d: 'M5.5 15 12 8.5l6.5 6.5' },
  'arrow-left': { d: 'M20 12H4.5M11 5.5 4.5 12l6.5 6.5' },
  'arrow-right': { d: 'M4 12h15.5M13 5.5l6.5 6.5-6.5 6.5' },
  plus: { d: 'M12 4.5v15M4.5 12h15' },
  minus: { d: 'M4.5 12h15' },
  'more-horizontal': { solid: dot(5, 12) + dot(12, 12) + dot(19, 12) },
  'grip-vertical': { solid: [5, 12, 19].map((y) => dot(9, y) + dot(15, y)).join('') },
  dot: { solid: dot(12, 12, 2) },
  'circle-solid': { solid: ring(12, 12, 9.5) },
  'panel-left': { d: `${FRAME}M9.5 4v16` },
  search: { d: `${ring(10.5, 10.5, 6.5)}M15.5 15.5l5 5` },
  'scan-search': { d: `${BRACKETS}M8 20.5H6.5M3.5 16v2${ring(11.5, 11.5, 3.5)}M14 14l2.5 2.5` },

  // États et lecture
  'circle-check': { d: `${CIRCLE}M8 12.2l3 3 5-6` },
  'circle-x': { d: `${CIRCLE}M9 9l6 6M15 9l-6 6` },
  'triangle-alert': { d: `${TRIANGLE}M12 9.5V14`, solid: dot(12, 16.6, 1.3) },
  info: { d: `${CIRCLE}M12 11v5.5`, solid: dot(12, 7.9, 1.3) },
  loader: { d: 'M12 3a9 9 0 1 0 9 9' },
  play: {
    solid: facet(
      [
        [6.5, 4.2],
        [6.5, 19.8],
        [19.8, 12],
      ],
      1.2,
    ),
  },
  pause: {
    solid: [6.5, 13.5]
      .map((x) =>
        facet([
          [x, 4.5],
          [x + 4, 4.5],
          [x + 4, 19.5],
          [x, 19.5],
        ]),
      )
      .join(''),
  },
  // Assistant : « Parlez à l'Assistant », la voix que l'Assistant écoute : la capsule est une facette pleine taillée comme les
  // emblèmes Element, l'étrier qui la recueille est un ruban à pans droits, coupé net, posé sur son pied.
  microphone: {
    d: 'M5.5 10v2.5L9 17h6l3.5-4.5V10M12 17v4M8.5 21h7',
    solid: facet([
      [12, 2.5],
      [15.5, 5],
      [15.5, 11],
      [12, 13.5],
      [8.5, 11],
      [8.5, 5],
    ]),
  },
  assistant: { d: CIRCLE, solid: dot(9, 9, 1.15) + dot(15, 9, 1.15) + dot(12, 12, 1.15) + dot(9, 15, 1.15) + dot(15, 15, 1.15) },
  eye: { d: EYE, solid: dot(12, 12, 2.5) },
  'eye-off': { d: `${EYE}M4.5 3.5l15 17` },
  lock: { d: 'M10 21h7a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v4M8 11V7.5a4 4 0 0 1 8 0V11' },
  'lock-open': { d: 'M10 21h7a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v4M8 11V7.5a4 4 0 0 1 7.6-1.7' },
  user: { d: `${ring(12, 8, 3.5)}M5 20.5c0-4 3-6.5 7-6.5s7 2.5 7 6.5` },

  // Fichiers et édition
  save: { d: 'M8.5 20.5H18a2 2 0 0 0 2-2V8l-4.5-4.5h-10a2 2 0 0 0-2 2V15M8 3.5V8h6.5M11 20.5V14h6v6.5' },
  download: { d: 'M12 3.5V16M6.5 10.5 12 16l5.5-5.5M4 20.5h16' },
  upload: { d: 'M12 16V4M6.5 9.5 12 4l5.5 5.5M4 20.5h16' },
  folder: { d: 'M8 19.5h11a1.5 1.5 0 0 0 1.5-1.5V8.5A1.5 1.5 0 0 0 19 7h-7L9.5 4.5h-5A1.5 1.5 0 0 0 3 6v9' },
  trash: { d: 'M4 6.5h16M9.5 6.5V4h5v2.5M18 6.5l-.8 12.2a2 2 0 0 1-2 1.8H10.5M6 6.5l.6 9M10 11v4.5M14 11v4.5' },
  copy: {
    d:
      'M12.5 20.5h6A1.5 1.5 0 0 0 20 19v-8.5A1.5 1.5 0 0 0 18.5 9h-8A1.5 1.5 0 0 0 9 10.5V17' +
      'M5.5 15H5a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 5 3.5h8.5A1.5 1.5 0 0 1 15 5v.5',
  },
  'clipboard-paste': {
    d: 'M9 4.5H6.5A1.5 1.5 0 0 0 5 6v9M15 4.5h2.5A1.5 1.5 0 0 1 19 6v13a1.5 1.5 0 0 1-1.5 1.5H10M9 3h6v3.5H9zM9 13.5h6.5M13 10.5l3 3-3 3',
  },
  undo: { d: 'M9 14.5 4 9.5l5-5M4 9.5h10.5a5 5 0 0 1 0 10H11' },
  redo: { d: 'M15 14.5l5-5-5-5M20 9.5H9.5a5 5 0 0 0 0 10H13' },
  'rotate-ccw': { d: 'M3.5 4.5V10H9M3.8 10A8.5 8.5 0 1 1 5.5 17.5' },
  'rotate-cw': { d: 'M20.5 4.5V10H15M20.2 10A8.5 8.5 0 1 0 18.5 17.5' },
  pencil: { d: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5' },
  'pen-line': { d: 'M4 20l.9-4L15.5 5.4l3.1 3.1L8 19.1zM13 20.5h7.5' },
  palette: {
    d: 'M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 2-.9 2-2 0-1.4-1.2-1.7-1.2-3 0-1.1.9-2 2.2-2h2.5a3 3 0 0 0 3-3c0-3.9-3.8-7-8.5-7z',
    solid: dot(7.8, 11.8, 1.3) + dot(10.4, 7.9, 1.3) + dot(15, 7.9, 1.3),
  },

  // Espaces de travail : chacun dit ce qu'on y fait
  // Préparation : une pièce posée sur le plateau.
  'space-prepare': {
    d: 'M8 13V5h8.5v8',
    solid: facet([
      [5.5, 16],
      [22, 16],
      [18.5, 21],
      [2, 21],
    ]),
  },
  // Prévisualisation : la pièce tranchée, couche par couche, et le point de dépose sur la couche en cours.
  'space-preview': { d: 'M4 19h16M6.5 15h11M9 11h6M9.5 7H12', solid: dot(14.3, 7, 1.7) },
  // Modélisation : un profil d'esquisse que le point en cours de pose vient fermer.
  'space-model': { d: 'M8.2 19.5h11.3V13h-7V4.5H5v11.8', solid: dot(5, 19.5) },
  // Dev : une invite de commande.
  'space-dev': { d: `${FRAME}M8.5 8.5 12 11.5l-3.5 3M13.5 15.5H17` },
  // Paramètres : un écrou, la pièce qu'on serre pour régler une machine.
  'space-settings': { d: `M4.6 14.8 3 12l4.5-7.8h9L21 12l-4.5 7.8h-6.2${ring(12, 12, 3)}` },

  // Tracé : onglets de Prévisualisation et catégories du moteur
  // Édition : un nœud du tracé et ses deux poignées.
  'node-edit': {
    d: 'M6.2 6.5h3.4M14.4 6.5h3.4M3.5 19C7 19 8 10.5 10.4 8.4M13.6 8.4C16 10.5 17 19 20.5 19',
    solid:
      facet(
        [
          [10.1, 4.6],
          [13.9, 4.6],
          [13.9, 8.4],
          [10.1, 8.4],
        ],
        0.6,
      ) +
      dot(4.6, 6.5, 1.5) +
      dot(19.4, 6.5, 1.5),
  },
  // Fonction : le « f » des fonctions.
  function: { d: 'M16.5 5c-3-1.5-5.5 0-5.5 3.5V16c0 3-1.5 4.5-4.5 3.5M7.5 11.5h8' },
  // Lissage des couches : l'escalier des couches et la pente qu'il doit suivre.
  'layer-smoothing': { d: 'M5 20.5h4.5V16H14v-4.5h4.5V7M3.5 15 14.5 4' },
  // Orientation de la tête : la buse inclinée, à côté de la verticale en pointillé.
  'head-tilt': { d: 'M7.5 20.5 7 14.4l4-6.9 6 3.5-4 6.9zM7.5 11V8M7.5 5.5V3' },
  // Collisions : la buse qui vient heurter la pièce.
  collision: {
    d: 'M5 3.5h7V8l-3.5 4L5 8zM13 11.5l3-2.5M15.5 14.5H19',
    solid: facet([
      [3, 14.5],
      [13, 14.5],
      [13, 21],
      [3, 21],
    ]),
  },
  // Déplacements : le saut à vide (pointillé) entre deux dépôts de matière.
  travel: {
    d: 'M6.5 13.5 8.3 10M10.5 7.5h3M15.7 10l1.8 3.5',
    solid: [2, 16]
      .map((x) =>
        facet([
          [x, 16.5],
          [x + 6, 16.5],
          [x + 6, 20.5],
          [x, 20.5],
        ]),
      )
      .join(''),
  },

  // Réglages et moteur
  sliders: { d: `M4 7.5h8.7M17.7 7.5H20${ring(15.2, 7.5, 2.5)}M4 16.5h2.3M11.3 16.5H20${ring(8.8, 16.5, 2.5)}` },
  route: { d: `M8.5 19H18v-7H6V5h9.5${ring(6, 19, 2.5)}${ring(18, 5, 2.5)}` },
  crosshair: { d: 'M8.83 18.8A7.5 7.5 0 1 0 5.2 15.17M12 2v5M12 17v5M2 12h5M17 12h5' },
  printer: { d: 'M4 20.5V5a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 5v15.5M4 9h16M10 9v3l2 2 2-2V9M7.5 18h9' },

  // Modèles, plateau et sélection
  box: { d: CUBE },
  'select-all': { d: `${BRACKETS}M8 20.5H6.5M3.5 16v2` },
  'layout-grid': { d: 'M4 4h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 17v-3h6v6H7' },
  pointer: { d: 'M5 4l5.5 15 2.3-6.2L19 10.5z' },
  'pointer-select': {
    d: 'M12 12l3 8.5 1.6-3.9 3.9-1.6zM4 9V6a2 2 0 0 1 2-2h3M13 4h3a2 2 0 0 1 2 2v2M4 13v3a2 2 0 0 0 2 2h2',
  },
  'axes-absolute': { d: 'M6 18V4M2.5 7.5 6 4l3.5 3.5M6 18h14M16.5 14.5 20 18l-3.5 3.5M6 18l6-6' },
  'axes-relative': {
    d: 'M6.5 15.5 9.64 3.4M5.37 5.91 9.64 3.4l2.51 4.27M6.5 15.5l11.62 3.01M15.61 14.24l2.51 4.27-4.27 2.51M6.5 15.5l6-3.5',
  },
  'filter-plus': { d: `${FUNNEL}M18 14v6M15 17h6` },
  'filter-check': { d: `${FUNNEL}M14.5 17l2.3 2.3 4.2-4.6` },
  'filter-x': { d: `${FUNNEL}M15.5 14.5l5 5M20.5 14.5l-5 5` },

  // Esquisse et modélisation
  circle: { d: CIRCLE },
  square: { d: FRAME },
  triangle: { d: TRIANGLE },
  waves: { d: 'M3 9.5c3-3 6-3 9 0s6 3 9 0M3 15.5c3-3 6-3 9 0s6 3 9 0' },
  // Accueil : la maison, ouverte en bas à gauche (coupe) ; la porte est une facette pleine qui ne touche pas le trait.
  home: {
    d: 'M4.5 15V10.5L12 3.5l7.5 7V20.5h-3',
    solid: facet(
      [
        [8.5, 20.5],
        [8.5, 14.5],
        [13.5, 14.5],
        [13.5, 20.5],
      ],
      0.8,
    ),
  },
  'orbit-view': { d: 'M6.4 18.6C3.4 17.6 3.3 13.7 6.6 9.9 10.4 5.5 16 3.1 19 4.4c2.2 1 2 3.8-.2 6.6', solid: dot(12, 12, 2.6) },
  mirror: {
    d: 'M15 6.5v11l5.5-5.5zM12 3v3M12 10.5v3M12 18v3',
    solid: facet(
      [
        [10, 5.5],
        [10, 18.5],
        [2.8, 12],
      ],
      1.2,
    ),
  },

  // Outils du plateau (relevés dans l’aperçu Fidèle, dessins à valider)
  'plaque-plus': {
    d: 'M12 3v9M7.5 7.5h9',
    solid: facet(
      [
        [5.5, 15],
        [22, 15],
        [18.5, 21],
        [2, 21],
      ],
      0.6,
    ),
  }, // un plateau de plus
  'plaque-avant': {
    d: 'M8 11V4h9v7M12.5 7v10',
    solid: facet(
      [
        [5.5, 18],
        [22, 18],
        [20, 21.5],
        [2, 21.5],
      ],
      0.6,
    ),
  }, // le plateau passe devant
  'instance-plus': {
    d: 'M4 14V4h10M17 13v8M13 17h8',
    solid: facet(
      [
        [7, 7],
        [15, 7],
        [15, 11],
        [11, 11],
        [11, 15],
        [7, 15],
      ],
      0.6,
    ),
  }, // une copie de plus
  'instance-moins': {
    d: 'M4 14V4h10M13 17h8',
    solid: facet(
      [
        [7, 7],
        [15, 7],
        [15, 11],
        [11, 11],
        [11, 15],
        [7, 15],
      ],
      0.6,
    ),
  }, // une copie de moins
  orienter: {
    d: 'M4 9a8 8 0 0 1 13-4.5M17.5 1.5V6H13',
    solid: facet(
      [
        [4, 19],
        [12, 8.5],
        [21, 15.5],
        [18, 21],
        [4, 21],
      ],
      0.6,
    ),
  }, // la pièce bascule vers sa meilleure pose
  'poser-face': {
    d: 'M12 2.5v6M8.5 5.5L12 9l3.5-3.5',
    solid: facet(
      [
        [6, 12],
        [18, 12],
        [22, 20.5],
        [2, 20.5],
      ],
      0.6,
    ),
  }, // une face descend sur le plateau
  booleen: {
    d: 'M10 15H3.5V3.5H15V9',
    solid: facet(
      [
        [12, 11.5],
        [21, 11.5],
        [21, 21],
        [9, 21],
        [9, 18],
        [12, 18],
      ],
      0.6,
    ),
  }, // deux volumes qui se combinent
  'diviser-objets': {
    d: 'M12 2v4M12 9v4M12 16v6',
    solid:
      facet(
        [
          [2, 7],
          [9, 7],
          [9, 17],
          [2, 17],
        ],
        0.6,
      ) +
      facet(
        [
          [15, 7],
          [22, 7],
          [22, 17],
          [15, 17],
        ],
        0.6,
      ),
  }, // deux objets distincts
  'diviser-pieces': {
    d: 'M8 21H3V3h18v18h-5',
    solid:
      facet(
        [
          [6.5, 7],
          [11, 7],
          [11, 17],
          [6.5, 17],
        ],
        0.6,
      ) +
      facet(
        [
          [13, 7],
          [17.5, 7],
          [17.5, 17],
          [13, 17],
        ],
        0.6,
      ),
  }, // deux pièces dans le même objet
  assembler: {
    d: 'M3 21V13h5v-3h8v3h5v8',
    solid: facet(
      [
        [9.5, 2.5],
        [14.5, 2.5],
        [14.5, 7.5],
        [9.5, 7.5],
      ],
      0.6,
    ),
  }, // une pièce descend dans son logement
  'vue-assemblage': {
    d: 'M12 10v5M4 21h5M15 21h5',
    solid:
      facet(
        [
          [7, 2.5],
          [17, 2.5],
          [17, 8],
          [7, 8],
        ],
        0.6,
      ) +
      facet(
        [
          [6, 16.5],
          [18, 16.5],
          [18, 19],
          [6, 19],
        ],
        0.6,
      ),
  }, // pièces écartées, dans l'axe
  simplifier: { d: 'M7 19H3L12 4l9 15H11', solid: dot(12, 13.5, 2.2) }, // peu de triangles
  mesurer: {
    d: 'M3 4v16M21 4v16M6 12h12',
    solid:
      facet(
        [
          [5, 12],
          [9, 9],
          [9, 15],
        ],
        0.6,
      ) +
      facet(
        [
          [19, 12],
          [15, 9],
          [15, 15],
        ],
        0.6,
      ),
  }, // une cote entre deux faces
  'peindre-couleur': {
    d: 'M20.5 3.5L12 12',
    solid: facet(
      [
        [9.5, 11.5],
        [13, 15],
        [8, 21],
        [2.5, 21.5],
        [4.5, 15],
      ],
      0.6,
    ),
  }, // un pinceau chargé
  'peindre-supports': {
    d: 'M20.5 2.5L13 10M5 21v-6M10 21v-6',
    solid: facet(
      [
        [2.5, 9.5],
        [12, 12],
        [2.5, 13.5],
      ],
      0.6,
    ),
  }, // pinceau sur un porte-à-faux et ses piliers
  'peindre-couture': { d: 'M6 20.5V3.5h12v17', solid: dot(12, 6, 1.4) + dot(12, 10.5, 1.4) + dot(12, 15, 1.4) + dot(12, 19.5, 1.4) }, // la ligne de départs sur la paroi
  'surface-irreguliere': {
    d: 'M2.5 9l3-3.5 2.5 4L11 5l3 4.5L16.5 6l2.5 3.5 2.5-3',
    solid: facet(
      [
        [2.5, 13],
        [21.5, 13],
        [21.5, 20.5],
        [2.5, 20.5],
      ],
      0.6,
    ),
  }, // paroi rugueuse
  'relief-texture': {
    d: 'M2.5 7h4v-3h4v3h4v-3h4v3h3',
    solid: facet(
      [
        [2.5, 11],
        [7, 11],
        [7, 14],
        [11.5, 14],
        [11.5, 11],
        [16, 11],
        [16, 14],
        [21.5, 14],
        [21.5, 20.5],
        [2.5, 20.5],
      ],
      0.6,
    ),
  }, // l'image creuse la matière
  'texte-relief': {
    d: 'M5 6V3.5h14V6M12 3.500V14',
    solid: facet(
      [
        [5.5, 16.5],
        [22, 16.5],
        [18.5, 21],
        [2, 21],
      ],
      0.6,
    ),
  }, // une lettre dressée sur une face
  'dessin-svg': {
    d: 'M5 17C5 7 19 17 19 7',
    solid:
      facet(
        [
          [3, 18],
          [7, 18],
          [7, 22],
          [3, 22],
        ],
        0.6,
      ) +
      facet(
        [
          [17, 2],
          [21, 2],
          [21, 6],
          [17, 6],
        ],
        0.6,
      ),
  }, // une courbe entre deux points
  oreilles: { d: 'M8 16V5h8v11', solid: dot(5, 19, 3) + dot(19, 19, 3) }, // pastilles aux angles de la pièce
  'couche-variable': {
    d: 'M3 20h18M3 16h18',
    solid:
      facet(
        [
          [3, 3],
          [21, 3],
          [21, 7],
          [3, 7],
        ],
        0.6,
      ) +
      facet(
        [
          [3, 9.5],
          [21, 9.5],
          [21, 12.5],
          [3, 12.5],
        ],
        0.6,
      ),
  }, // couches épaisses puis fines
  connexion: { d: 'M3 10a13 13 0 0 1 18 0M7 14.500a7 7 0 0 1 10 0', solid: dot(12, 19, 2) }, // liaison sans fil avec la machine
  'filament-mixte': {
    d: 'M4 3v5c0 4 8 4 8 8v5',
    solid: facet(
      [
        [18, 3],
        [21, 3],
        [21, 10],
        [15, 15],
        [15, 11],
      ],
      0.6,
    ),
  }, // deux brins qui se rejoignent
  tableau: { d: 'M7 20.500H3v-17h18v17H10M3 9h18M9.5 9v11.5', solid: '' }, // un objet par ligne
  comparer: {
    d: 'M8 20.500H3v-17h6v14M15 6.500v14h6v-17h-3',
    solid: facet(
      [
        [11, 3],
        [13, 3],
        [13, 21],
        [11, 21],
      ],
      0.6,
    ),
  }, // deux préréglages face à face
} satisfies Record<string, ApexGlyph>;

export type ApexGlyphName = keyof typeof GLYPHS;
