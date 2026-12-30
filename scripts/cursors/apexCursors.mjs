// Jeu de curseurs d'Apex (décision de l'utilisateur, 2026-12-28, ADR 0010) : tous tirés de la même flèche à facettes,
// clairs et cernés de sombre pour se lire sur le plateau comme sur une pièce claire. Dessins sur une grille de 32 × 32.
const INK = '#f4f6fa';
const EDGE = '#14171d';
const EDGE_PX = 1.3; // largeur du cerne, de chaque côté

const points = (list) => list.map(([x, y]) => `${+x.toFixed(2)} ${+y.toFixed(2)}`).join('L');
/** Facette pleine. */
const facet = (list) => ({ d: `M${points(list)}Z`, width: 0 });
/** Ruban d'épaisseur constante, bouts coupés net. */
const ribbon = (list, width = 2) => ({ d: `M${points(list)}`, width });

const turned = (degrees) => {
  const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
  return ([x, y]) => [16 + x * c - y * s, 16 + x * s + y * c];
};

// Même écart à la pointe : un curseur qui remplace la flèche ne fait pas sauter le point visé.
const ARROW = facet([
  [4, 3],
  [4, 22.8],
  [9.2, 18.1],
  [18.2, 17.2],
]);

const arrowHead = (degrees, tip, base, half) =>
  facet(
    [
      [tip, 0],
      [base, half],
      [base, -half],
    ].map(turned(degrees)),
  );

/** Tige centrée, bouts fermés ; épaisseur paire : ses bords tombent sur les pixels. */
const shaft = (degrees, half, width) =>
  facet(
    [
      [-half, -width / 2],
      [half, -width / 2],
      [half, width / 2],
      [-half, width / 2],
    ].map(turned(degrees)),
  );

const resize = (degrees) => ({
  hotspot: [16, 16],
  parts: [shaft(degrees, 8, 4), arrowHead(degrees, 13, 6.5, 5.4), arrowHead(degrees + 180, 13, 6.5, 5.4)],
});

/** Séparation entre deux colonnes ou deux lignes : deux barres écartées, une flèche au dehors de chacune. */
const split = (degrees) => {
  const half = (side) => [
    facet(
      [
        [2, -10],
        [4, -10],
        [4, 10],
        [2, 10],
      ].map(turned(side)),
    ),
    facet(
      [
        [3, -1],
        [9, -1],
        [9, 1],
        [3, 1],
      ].map(turned(side)),
    ),
    arrowHead(side, 13.5, 8.5, 4.5),
  ];
  return { hotspot: [16, 16], edge: 1, parts: [...half(degrees), ...half(degrees + 180)] };
};

/** Doigt arrondi, du bout à la paume. */
const finger = (list, width = 2) => ({ ...ribbon(list, width), cap: 'round' });

const PALM = { d: 'M12 16H23V20.5C23 24.5 20.6 26.5 17.4 26.5C14.6 26.5 13 25.4 11.6 23.4L12 19Z', width: 0 };

/**
 * Une seule main, trois positions. Doigts de 2 px tous les 3 px, posés sur la grille : l'écart d'un pixel entre deux doigts est
 * un vide du contour, net à 32 px. `tips` : hauteur et décalage du bout de chaque doigt ; `thumb` : bout du pouce.
 */
const hand = (hotspot, tips, thumb) => ({
  hotspot,
  edge: 1,
  parts: [
    ...tips.map(([top, lean = 0], i) =>
      finger([
        [13 + i * 3 + lean, top],
        [13 + i * 3, 17],
      ]),
    ),
    finger([thumb, [12, 22]], 3),
    PALM,
  ],
});

/** Barre droite, bords posés sur les pixels. */
const bar = (left, top, right, bottom) =>
  facet([
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ]);

export const APEX_CURSORS = {
  default: { hotspot: [4, 3], parts: [ARROW] },
  pointer: hand([13, 3], [[4], [10], [10], [11]], [7.5, 17]),
  grab: hand([16, 16], [[7, -1], [5], [5], [7, 1]], [7.5, 17]),
  grabbing: hand([16, 16], [[13], [12], [12], [13]], [10.5, 18.5]),
  text: { hotspot: [16, 16], straight: true, edge: 1, parts: [bar(12, 5, 20, 7), bar(15, 7, 17, 25), bar(12, 25, 20, 27)] },
  crosshair: { hotspot: [16, 16], straight: true, edge: 1, parts: [bar(15, 5, 17, 27), bar(5, 15, 27, 17)] },
  move: {
    hotspot: [16, 16],
    parts: [shaft(0, 9, 2), shaft(90, 9, 2), ...[0, 90, 180, 270].map((a) => arrowHead(a, 13.5, 8, 4.4))],
  },
  'not-allowed': {
    hotspot: [4, 3],
    parts: [
      ARROW,
      { d: 'M28.2 23.6a5.4 5.4 0 1 1-10.8 0a5.4 5.4 0 1 1 10.8 0Z', width: 2 },
      ribbon([
        [19.2, 20],
        [26.4, 27.2],
      ]),
    ],
  },
  'ew-resize': resize(0),
  'nwse-resize': resize(45),
  'ns-resize': resize(90),
  'nesw-resize': resize(135),
  'col-resize': split(0),
  'row-resize': split(90),
};

/** Sens écrits autrement en CSS, même dessin. */
const ALIASES = { 'e-resize': 'ew-resize', 'w-resize': 'ew-resize', 'n-resize': 'ns-resize', 's-resize': 'ns-resize' };

/** Nom du dessin pour un mot-clé CSS de `cursor`, ou null s'il n'est pas du jeu (`none`, `auto`…). */
export function cursorName(keyword) {
  const name = ALIASES[keyword] ?? keyword;
  return Object.hasOwn(APEX_CURSORS, name) ? name : null;
}

/** `soft` arrondit une facette en l'épaississant ; un ruban n'a que son trait. */
const shape = ({ d, width, soft = 0, cap }, colour, extra) => {
  const stroke = width + soft + extra;
  const line = stroke ? ` stroke="${colour}" stroke-width="${+stroke.toFixed(2)}"` : '';
  return `<path d="${d}" fill="${width ? 'none' : colour}"${line}${cap ? ` stroke-linecap="${cap}"` : ''}/>`;
};

export function cursorSvg(name) {
  const { parts, straight, edge = EDGE_PX } = APEX_CURSORS[name];
  // Tout en lignes droites : aucun lissage, pour rester net aussi à 125 % et 150 %.
  const crisp = straight ? ' shape-rendering="crispEdges"' : '';
  // Tous les cernes d'abord : les parties se fondent, sans trait entre elles.
  const drawing = [...parts.map((p) => shape(p, EDGE, edge * 2)), ...parts.map((p) => shape(p, INK, 0))].join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" stroke-linejoin="round"${crisp}>${drawing}</svg>`;
}

/** Valeur CSS complète : dessin, point visé, puis le curseur du système en secours. */
export function cursorValue(name) {
  const [x, y] = APEX_CURSORS[name].hotspot;
  return `url("data:image/svg+xml,${encodeURIComponent(cursorSvg(name)).replace(/'/g, '%27')}") ${x} ${y}, ${name}`;
}
