/* Propositions d'icônes fixes. Grille 18, trait 1 px, coordonnées en .5 (traits nets à 18 px), comme les icônes « param » d'Orca.
   S / SF : structure grise (trait / plein) ; A / AF : accent orange, ce que la commande fait ou change. */
const S = (d, x = '') => `<path class="s" d="${d}" ${x}/>`;
const A = (d, x = '') => `<path class="a" d="${d}" ${x}/>`;
const SF = (d, x = '') => `<path class="sf" d="${d}" ${x}/>`;
const AF = (d, x = '') => `<path class="af" d="${d}" ${x}/>`;
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rect = (x, y, w, h, r = 1) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const f = (n) => Math.round(n * 100) / 100;
const hex = (x, y, r) => {
  const w = f(r * 0.866), h = r / 2;
  return `M${x} ${y - r}l${w} ${h}v${r}l${-w} ${h}l${-w} ${-h}v${-r}z`;
};
const cube = (x, y, r) => {
  const w = f(r * 0.866), h = r / 2;
  return `${hex(x, y, r)}M${x - w} ${y - h}l${w} ${h}l${w} ${-h}M${x} ${y}v${r}`;
};
/* Cube vu de l'autre côté : montre les trois faces cachées du premier. */
const cubeBack = (x, y, r) => {
  const w = f(r * 0.866), h = r / 2;
  return `${hex(x, y, r)}M${x - w} ${y + h}l${w} ${-h}l${w} ${h}M${x} ${y}v${-r}`;
};
const face = (x, y, r, which) => {
  const w = f(r * 0.866), h = r / 2;
  const p = {
    haut: `M${x} ${y - r}l${w} ${h}l${-w} ${h}l${-w} ${-h}z`,
    gauche: `M${x - w} ${y - h}l${w} ${h}v${r}l${-w} ${-h}z`,
    droite: `M${x + w} ${y - h}l${-w} ${h}v${r}l${w} ${-h}z`,
    bas: `M${x} ${y}l${w} ${h}l${-w} ${h}l${-w} ${-h}z`,
    fondGauche: `M${x} ${y - r}v${r}l${-w} ${h}v${-r}z`,
    fondDroite: `M${x} ${y - r}v${r}l${w} ${h}v${-r}z`,
  };
  return p[which];
};
/* Pièces communes : elles donnent les mêmes proportions à toute une famille. */
const PAGE = 'M10.5 1.5h-6a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-10zM10.5 1.5v4h4';
const PAGE_CUT = 'M8.5 16.5h-5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1h6l4 4v2.5M9.5 1.5v4h4';
const UP = 'M14 16.5v-6M11.5 13l2.5-2.5 2.5 2.5';
const DOWN = 'M14 10.5v6M11.5 14l2.5 2.5 2.5-2.5';
const PLUS = 'M14 11v5.5M11.25 13.75h5.5';
const TRAY = 'M1.5 11.5v4a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4';
const DASHED = 'M1.5 4.5v-2a1 1 0 0 1 1-1h2M7.5 1.5h3M13.5 1.5h2a1 1 0 0 1 1 1v2M16.5 7.5v3M16.5 13.5v2a1 1 0 0 1-1 1h-2M10.5 16.5h-3M4.5 16.5h-2a1 1 0 0 1-1-1v-2M1.5 10.5v-3';
const CORNERS = 'M1.5 5v-3.5H5M13 1.5h3.5V5M16.5 13v3.5H13M5 16.5H1.5V13';
const CODE = 'M4.5 2.5l-3 3 3 3M10.5 2.5l3 3-3 3M8.5 1.5l-2 8';
const PLATE = 'M5 9.5h11.5l-3.5 5H1.5z';
const FOLDER = 'M2.5 15.5a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1h4l2 2h7a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1z';
const BIN = 'M2.5 4.5h13M6.5 4.5v-2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2M4 4.5l.6 11a1 1 0 0 0 1 1h6.8a1 1 0 0 0 1-1l.6-11';
const SLIDERS_CUT = 'M1.5 3.5h13M1.5 7.5h11M1.5 11.5h7';
const nozzle = (x, y) => `M${x - 2} ${y}h4v4l-1.5 2.5h-1L${x - 2} ${y + 4}z`;
const spool = (x, y, r) => ring(x, y, r) + ring(x, y, Math.max(0.8, f(r * 0.3)));

/* Par commande du catalogue. Une commande absente d'ici garde son icône d'Orca. */
const DESSINS = {
  // Fichier
  'f.nouvfen': S('M4.5 4.5v-2a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-2') + S(rect(1.5, 5.5, 11, 11) + 'M1.5 8.5h11') + A('M7 10.5v4M5 12.5h4'),
  'f.recents': S(PAGE_CUT) + A(`${ring(13.5, 13.5, 3)}M13.5 12v1.5l1 .8`),
  'f.recent1': S(PAGE) + A(cube(9, 11, 3)),
  'f.enregsous': S('M8 16.5H2.5a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1h10l3 3v3M5.5 1.5v4h6v-4') + A('M9.5 16.5l.7-2.7 4.3-4.3 2 2-4.3 4.3z'),
  'f.importer': S(TRAY) + A('M9 1.5v10M5.5 8L9 11.5 12.5 8'),
  'f.exporter': S(TRAY) + A('M9 12V1.5M5.5 5L9 1.5 12.5 5'),
  'i.modele': S(cube(6.5, 7, 5.5)) + A(DOWN),
  'i.autres': S(PAGE_CUT + 'M5 11.5l2.5-4 2.5 4z') + A(DOWN),
  'i.formats': S(PAGE_CUT + 'M5 12.5c0-4 4-1 4-5') + A(DOWN),
  'i.zip': S(PAGE_CUT + 'M5.5 3v1.5M6.5 5.5v1.5M5.5 8v1.5M6.5 10.5v1.5') + A(DOWN),
  'i.config': S(SLIDERS_CUT + 'M5.5 2v3M10.5 6v3M4.5 10v3') + A(DOWN),
  'i.gcode': S(CODE) + A(DOWN),
  'e.gcode': S(CODE) + A(UP),
  'e.stl1': S(cube(6.5, 7, 5.5)) + A(UP),
  'e.stls': S(cube(4.75, 4.75, 3.5) + cube(12.25, 4.75, 3.5) + cube(4.75, 12.75, 3.5)) + A(UP),
  'e.drc1': S(cube(6.5, 9, 3.5) + 'M1.5 1.5l2.5 2.5M4 2v2H2M11.5 1.5L9 4M9 2v2h2') + A(UP),
  'e.drcs': S(cube(4, 8, 2.5) + cube(10, 8, 2.5) + 'M1.5 1.5l2 2M3.5 1.5v2h-2M12.5 1.5l-2 2M10.5 1.5v2h2') + A(UP),
  'e.3mf': S(PAGE_CUT + cube(7, 10.5, 2.8)) + A(UP),
  'e.plaque': S('M1.5 9.5l2.5-4h9l-2.5 4zM4.5 3.5h7M5.5 1.5h5M1.5 12.5h7') + A(UP),
  'e.plaques': S('M1.5 5.5l2.5-4h9l-2.5 4zM1.5 9h9l1-1.5M1.5 12.5h7') + A(UP),
  'e.obj': S('M1.5 11.5h6v-3h-6v-3h6v-3h6') + A(UP),
  'e.preregl': S(SLIDERS_CUT + 'M5.5 2v3M10.5 6v3M4.5 10v3') + A(UP),
  // Édition
  'ed.suppr': S(BIN) + A('M7.5 7.5v6M10.5 7.5v6'),
  'ed.toutsuppr': S('M2.5 8.5h13M4 8.5l.5 7a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1l.5-7') + A(rect(3.5, 4, 2.5, 2.5, 0.3) + rect(7.75, 1.5, 2.5, 2.5, 0.3) + rect(12, 4, 2.5, 2.5, 0.3)),
  'ed.dupplaque': S('M5 2.5h11.5l-3 4.5H2zM3.7 10L2 12.5h7') + A(PLUS),
  'ed.tout': S(DASHED) + AF(rect(5, 5, 8, 8)),
  'ed.toutplaques': S(rect(1.5, 1.5, 6.5, 6.5) + rect(10, 1.5, 6.5, 6.5) + rect(1.5, 10, 6.5, 6.5) + rect(10, 10, 6.5, 6.5)) + AF([3.5, 12].flatMap((x) => [3.5, 12].map((y) => rect(x, y, 2.5, 2.5, 0.4))).join('')),
  'ed.rien': S(DASHED) + A('M5.5 5.5l7 7M12.5 5.5l-7 7'),
  'ed.select': S('M3.5 2.5l4.25 12.5 2-5.25 5.25-2z') + A('M11.5 11.5l4 4'),
  // Affichage
  'v.persp': S(rect(2.5, 6.5, 9, 9, 0.01)) + A('M8 3.5h6.5v6.5H8zM2.5 6.5L8 3.5M11.5 6.5l3-3M11.5 15.5l3-5.5M2.5 15.5L8 10'),
  'v.ortho': S(rect(2.5, 6.5, 9, 9, 0.01)) + A('M6.5 2.5h9v9h-9zM2.5 6.5l4-4M11.5 6.5l4-4M11.5 15.5l4-4M2.5 15.5l4-4'),
  'v.autopersp': S('M5.5 7.5h6v6h-6zM8 4.5h4.5v4.5') + A('M2 6.5A7.5 7.5 0 0 1 14.5 3.8M15 1.5v2.7h-2.7M16 11.5A7.5 7.5 0 0 1 3.5 14.2M3 16.5v-2.7h2.7'),
  'v.nav': S(ring(9, 9, 7.5)) + A('M9 10V4M7.5 5.5L9 4l1.5 1.5M9 10l4.5 2.5M9 10l-4.5 2.5'),
  'v.grille': S('M4.5 3.5h9l3 11h-15z') + A('M3.6 7h10.8M2.6 10.5h12.8M7.5 3.5l-1 11M10.5 3.5l1 11'),
  'v.axes': S('M9 10l-5.5 5.5M9 10h7.5M9 10V1.5') + A('M7.2 3.3L9 1.5l1.8 1.8M14.7 8.2l1.8 1.8-1.8 1.8M3.5 13v2.5H6'),
  'v.surpl': S('M5.5 16.5v-8h-3v-6h13v6h-3') + A('M5.5 8.5h7M7 11l1.5-1.5M9.5 12l2.5-2.5M12 13l2.5-2.5'),
  'v.etiq': S(cube(6.5, 11.5, 4.5)) + A('M8.5 1.5h8v4.5h-4l-1.5 1.5V6H8.5zM10.5 3.8h4'),
  'v.volcol': S(cube(9, 10, 3.5)) + A('M2.5 4a6.5 2.5 0 1 0 13 0a6.5 2.5 0 1 0-13 0v10a6.5 2.5 0 0 0 13 0V4'),
  'v.contour': S(cube(9, 9, 4.8)) + A(hex(9, 9, 7.7)),
  'v.filaire': S(hex(9, 9, 7.5)) + A('M9 1.5L2.5 12.75h13zM9 16.5L2.5 5.25h13z'),
  'v.idex': S(nozzle(4.5, 3.5) + 'M1.5 1.5h15M1.5 15.5h15') + A(nozzle(13.5, 3.5) + 'M9 13h7'),
  'v.souris3d': S('M2.5 14a6.5 2.2 0 1 0 13 0a6.5 2.2 0 1 0-13 0M5.5 9v3.5M12.5 9v3.5M5.5 9a3.5 1.4 0 1 0 7 0a3.5 1.4 0 1 0-7 0') + A('M9 5.5v-4M7.2 3.2L9 1.5l1.8 1.7'),
  'v.realiste': S(ring(9, 9, 7.5)) + A('M4.5 8.5A4.6 4.6 0 0 1 8.5 4.5M9.5 14.5a5.5 5.5 0 0 0 5-5M10.5 12.5a4 4 0 0 0 2-2'),
  'v.rayonsx': S(hex(9, 9, 7.5)) + A(ring(9, 9, 2) + 'M9 1.5v3.5M2.5 12.75l4-2.3M15.5 12.75l-4-2.3'),
  'v.coupe': S('M7 2.7L2.5 5.25v7.5L7 15.3M11 2.7l4.5 2.55v7.5L11 15.3') + A('M7 5.5l4-2.5v9.5L7 15z'),
  'v.focus': S(ring(9, 9, 7.5), 'stroke-dasharray="2.5 2.2"') + AF(hex(9, 9, 4.5)),
  'v.masse': S(ring(9, 9, 6.5)) + AF('M9 9V2.5A6.5 6.5 0 0 1 15.5 9zM9 9v6.5A6.5 6.5 0 0 1 2.5 9z'),
  'v.4k': S(CORNERS) + A('M5.5 5.5v3.5h3M8 5.5v7M10.5 5.5v7M13 5.5L10.5 9l2.5 3.5'),
  'v.flou': S('M4.5 2.5h9l3 5.5h-15z') + A('M3.5 11h11M5.5 13.5h7M7.5 16h3'),
  'v.camera': S('M2.5 5.5h2.5l1.5-2h5l1.5 2h2.5a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1z') + A(ring(9, 10, 2.5)),
  'v.replier': S(rect(1.5, 2.5, 15, 13) + 'M6.5 2.5v13') + A('M12.5 6.5L10 9l2.5 2.5'),
  // Vues : la face regardée est pleine ; les trois faces cachées se voient depuis l'autre côté du cube.
  'c.defaut': S('M1.5 8.5L9 2l7.5 6.5M3.5 7v8.5h11V7') + A('M7.5 15.5v-4.5h3v4.5'),
  'c.dessus': AF(face(9, 9, 7.5, 'haut')) + S(cube(9, 9, 7.5)),
  'c.face': AF(face(9, 9, 7.5, 'gauche')) + S(cube(9, 9, 7.5)),
  'c.droite': AF(face(9, 9, 7.5, 'droite')) + S(cube(9, 9, 7.5)),
  'c.dessous': AF(face(9, 9, 7.5, 'bas')) + S(cubeBack(9, 9, 7.5)),
  'c.gauche': AF(face(9, 9, 7.5, 'fondGauche')) + S(cubeBack(9, 9, 7.5)),
  'c.arriere': AF(face(9, 9, 7.5, 'fondDroite')) + S(cubeBack(9, 9, 7.5)),
  'c.plaque': S(CORNERS) + A('M6.5 6.5h7l-2 5h-7z'),
  'c.zoomp': S(`${ring(7.5, 7.5, 5.5)}M11.5 11.5l5 5`) + A('M7.5 5v5M5 7.5h5'),
  'c.zoomm': S(`${ring(7.5, 7.5, 5.5)}M11.5 11.5l5 5`) + A('M5 7.5h5'),
  // Préréglages et aide
  'g.acces': S(rect(1.5, 3.5, 15, 11)) + A('M4.5 7l2 2-2 2M8.5 11.5h5'),
  'g.paquet': S('M2.5 6.5h13v10h-13zM2.5 6.5l2-4h9l2 4M9 2.5v4') + A('M5 10h8M5 13h8M7 8.8v2.4M11 11.8v2.4'),
  'g.modules': S('M1.5 6.5h3.7a1.8 1.8 0 1 1 3.6 0h3.7v3.2a1.8 1.8 0 1 1 0 3.6v3.2h-11z') + A('M7 9v5M4.5 11.5h5'),
  'g.file': S('M2.5 3.5h10M2.5 7.5h10M2.5 11.5h5') + A('M9.5 13.5h6.5M13.5 11l2.5 2.5-2.5 2.5'),
  'h.assist': S(rect(1.5, 2.5, 15, 13) + 'M9.5 6.5h4M9.5 11.5h4') + A('M4 6.5l1.2 1.2L7.3 5.5M4 11.5l1.2 1.2 2.1-2.2'),
  'h.dossier': S(FOLDER) + A(ring(9, 10, 1.7) + 'M9 6.8v1.5M9 11.7v1.5M5.8 10h1.5M10.7 10h1.5'),
  'h.migrer': S(spool(4.5, 11.5, 3) + spool(13.5, 11.5, 3)) + A('M4.5 5.5C6 3 11 2.5 13 5M13.5 2v3.3h-3.3'),
  'h.perf': S('M2.8 14.5a7.5 7.5 0 1 1 12.4 0M9 2.5v1.5M3.7 5.2l1 1M14.3 5.2l-1 1') + A('M9 10.5l3-4') + AF(ring(9, 10.5, 1.3)),
  'h.astuce': S('M6.5 12.5c0-2-2-2.5-2-5.5a4.5 4.5 0 0 1 9 0c0 3-2 3.5-2 5.5zM7 14.5h4M8 16.5h2') + A('M9 12V9M7.3 7.3L9 9l1.7-1.7'),
  'b.aide': S(ring(9, 9, 7.5) + ring(9, 9, 3)) + A('M3.7 3.7l3.2 3.2M14.3 3.7l-3.2 3.2M14.3 14.3l-3.2-3.2M3.7 14.3l3.2-3.2'),
  // Calibration
  'k.debit': S(nozzle(9, 1.5) + 'M1.5 16.5h15') + A('M2.5 11.5h3M6.5 11.5h3.5M11 11.5h4.5M2.5 13h3M6.5 13.8h3.5M11 14.5h4.5M6.5 11.5v2.3M10 11.5v2.3M11 11.5v3M15.5 11.5v3M2.5 11.5V13M5.5 11.5V13'),
  'k.virage': S('M3.5 16.5v-9a5 5 0 0 1 5-5h8') + A('M3.5 5v-2.5H6M7 9l-3-3'),
  'k.vibf': S('M1.5 1.5v15h15') + A('M3.5 9c1-6 2-6 3 0s2 6 3 0 2-6 3 0 2 6 3 0'),
  'k.viba': S('M1.5 1.5v15h15') + A('M3.5 9C4.5 1 5.5 1 6.5 9s2 4 3 0 2-2.5 3 0 2 1 3.5 0'),
  'k.vfa': S(rect(2.5, 1.5, 13, 15)) + A('M6 4c1.3 1.7-1.3 3.3 0 5s-1.3 3.3 0 5M9 4c1.3 1.7-1.3 3.3 0 5s-1.3 3.3 0 5M12 4c1.3 1.7-1.3 3.3 0 5s-1.3 3.3 0 5'),
  'k.guide': S('M9 4.5C7 3 4.5 2.5 1.5 2.5v11c3 0 5.5.5 7.5 2 2-1.5 4.5-2 7.5-2v-11c-3 0-5.5.5-7.5 2zM9 4.5v11') + A('M11.5 7.3l2.5-.6M11.5 10.3l2.5-.6'),
  // Barre des menus
  'b.fichier': S(PAGE) + A('M6.5 9.5h5M6.5 12.5h5'),
  'b.edition': S('M2.5 15.5l.8-3.8L12 3l3 3-8.7 8.7z') + A('M10 5l3 3'),
  'b.affichage': S('M1.5 9C4 5 6.5 4 9 4s5 1 7.5 5c-2.5 4-5 5-7.5 5S4 13 1.5 9z') + A(ring(9, 9, 2)),
  'b.calib': S(rect(1.5, 6, 15, 6)) + A('M4.5 6v2M7 6v3M9.5 6v2M12 6v3M14.5 6v2'),
  'b.plus': S('M4.5 1.5v6M4.5 11.5v5M9 1.5v2M9 7.5v9M13.5 1.5v8M13.5 13.5v3') + A(ring(4.5, 9.5, 2) + ring(9, 5.5, 2) + ring(13.5, 11.5, 2)),
  'b.assistant': S(ring(9, 9, 7.5)) + AF([[9, 9], [6, 6], [12, 6], [6, 12], [12, 12]].map(([x, y]) => ring(x, y, 1.1)).join('')),
  // Espaces
  'o.model': S('M6 15.5h9.5v-5.5H10V2.5H3.5V13') + AF(ring(3.5, 15.5, 1.6)),
  'o.dev': S(rect(1.5, 2.5, 15, 13)) + A('M4.5 6.5L7 9l-2.5 2.5M9 11.5h4'),
  // Découper, exporter, envoyer
  'a.trancher': S('M3.5 7.5v8h11v-8M3.5 10.5h11M3.5 13h11') + A('M1.5 7.5h15M9 1.5v3.5M7.3 3.5L9 5.2l1.7-1.7'),
  'a.plaque': S('M5 2.5h8M5 5h8M5 7.5h8') + A('M4.5 10.5h12l-3.5 5H1.5z'),
  'a.tout': S('M2.5 2.5h5M2.5 4.5h5M2.5 6.5h5M10.5 2.5h5M10.5 4.5h5M10.5 6.5h5') + A('M1.5 9.5h7v2.5h-7zM9.5 9.5h7v2.5h-7zM1.5 14h7v2.5h-7zM9.5 14h7v2.5h-7z'),
  'a.export': '=e.gcode',
  'a.sgcode': '=e.gcode',
  'a.s3mf': '=e.plaque',
  'a.s3mfs': '=e.plaques',
  'a.imprt': S('M2.5 16.5v-14a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v14zM2.5 5h13M7.5 5v1.5L9 8l1.5-1.5V5') + A('M4.5 16.5v-4.5h3.5v4.5M10 16.5v-4.5h3.5v4.5'),
  'a.envoi': S('M16.5 1.5L1.5 7.5l5.5 3 3 5.5z') + A('M16.5 1.5L7 10.5'),
  'a.envoit': S('M16.5 1.5L6.5 5.5l4 2 2 4z') + A('M1.5 9.5h5M3.5 12.5h5M1.5 15.5h9'),
  // Outils
  't.simplifier': S('M9 2.5l7.5 13h-15z') + A('M5.25 9h7.5L9 15.5z'),
  't.texture': S(cube(9, 9, 7.5)) + AF('M4 7.3l2 1.1v2.4L4 9.7zM6.5 11.2l2 1.1v2.4l-2-1.1z'),
  // Imprimante et filaments
  's.typebuse': S('M5.5 1.5h7v7L10.5 12h-3l-2-3.5zM5.5 5h7') + A('M9 14v2.5M6.5 15.5h-3M14.5 15.5h-3'),
  's.plateau': S('M4.5 4.5h12l-3 9h-12z') + AF([[6.5, 7], [10, 7], [13.3, 7], [5.5, 10.5], [9, 10.5], [12.3, 10.5]].map(([x, y]) => ring(x, y, 0.8)).join('')),
  's.ams': S('M1.5 14.5v-6a4 4 0 0 1 4-4h7a4 4 0 0 1 4 4v6zM1.5 12.5h15') + A('M4.5 7.5v3M7.5 7.5v3M10.5 7.5v3M13.5 7.5v3'),
  's.filplus': S(spool(7, 7, 5.5)) + A(PLUS),
  's.filchoix': S(`${ring(4, 4.5, 2.5)}${ring(4, 13.5, 2.5)}M9 4.5h3M9 13.5h3`) + A('M12.5 4l1.5 1.5 2.5-3M12.5 13l1.5 1.5 2.5-3'),
  's.filmixte': S('M4 1.5v3c0 4.5 5 4 5 8') + A('M14 1.5v3c0 4.5-5 4-5 8v4'),
  's.filmenu': S(spool(7, 7, 5.5)) + AF(ring(11, 15, 1) + ring(14, 15, 1) + ring(17, 15, 1)),
  'xf.fus': S('M1.5 4.5c4 0 4 4.5 7 4.5M1.5 13.5c4 0 4-4.5 7-4.5') + A('M8.5 9h7.5M13 6l3 3-3 3'),
  'xf.dec': S('M1.5 9h5') + A('M6.5 9c3 0 3-5.5 6-5.5M6.5 9h6M6.5 9c3 0 3 5.5 6 5.5') + AF(ring(14.5, 3.5, 1.4) + ring(14.5, 9, 1.4) + ring(14.5, 14.5, 1.4)),
  'xf.sup': '=ed.suppr',
  // Traitement
  's.prereg': S('M3.5 1.5h11v15L9 13l-5.5 3.5z') + A('M6 5.5h6M6 8.5h6M8 4.3v2.4M10.5 7.3v2.4'),
  's.pr020': S('M1.5 1.5v15') + A(rect(4.5, 2, 12, 4, 1.5) + rect(4.5, 7, 12, 4, 1.5) + rect(4.5, 12, 12, 4, 1.5)),
  's.pr012': S('M1.5 1.5v15') + A(rect(4.5, 2, 12, 2, 1) + rect(4.5, 5, 12, 2, 1) + rect(4.5, 8, 12, 2, 1) + rect(4.5, 11, 12, 2, 1) + rect(4.5, 14, 12, 2, 1)),
  's.prsup': '=ed.suppr',
  's.preregeff': S('M3.2 6A7 7 0 1 1 2.2 10.5') + A('M2.5 2v4.2h4.2') + AF(ring(9, 9, 1.4)),
  // Objets et plaques
  'l.arbre': S('M3.5 1.5v12h4M3.5 7h4') + A(rect(7.5, 5, 9, 4) + rect(7.5, 11.5, 9, 4)),
  'l.objet': S(cube(7.5, 7.5, 6)) + A('M10.5 9.5l2.3 7 1.4-3 3-1.3z'),
  'l.piece': S(cube(6.5, 7, 5)) + A('M10 10.5h1.5M13 10.5h1.5M16.5 11v1.5M16.5 14v1.5M15 16.5h-1.5M12 16.5h-1.5M9 15.5V14M9 12.5V11.5'),
  'l.instance': S(cube(6, 6.5, 4.5)) + A(cube(12, 11.5, 4.5)),
  'l.plage': S('M2.5 1.5h8v15h-8zM2.5 6h8M2.5 12h8') + A('M13 6h3.5M13 12h3.5M14.75 6v6'),
  'l.multi': S(CORNERS) + A(rect(4, 4, 6, 6) + 'M12.5 7.5h.5a1 1 0 0 1 1 1V13a1 1 0 0 1-1 1H8.5a1 1 0 0 1-1-1v-.5'),
  'l.filobj': S(cube(6.5, 7, 5.5)) + A(spool(13.5, 13.5, 3)),
  'pa.tout': '=ed.tout',
  'pa.suppr': '=ed.toutsuppr',
  'pn.nom': S(rect(1.5, 1.5, 15, 15, 2)) + A('M7 6.5l2.5-2v9'),
  'pn.liste': S(rect(1.5, 5.5, 3, 7) + rect(13.5, 5.5, 3, 7)) + A(rect(6, 2.5, 6, 13)),
  // Repère de vue
  'w.cube': S(cube(9, 7, 5.5)) + A('M1.5 10.5c.5 3.5 4 5.5 7.5 5.5s5.5-1 7-3M13.3 13l2.7-.5.5 2.7'),
  'w.accueil': '=c.defaut',
  'w.menu': '=b.affichage',
  'w.persp': '=v.persp',
  // Prévisualisation
  'z.mode': S('M9 1.5a7.5 7.5 0 1 0 0 15c1.3 0 1.8-.8 1.8-1.7 0-1.3-1-1.5-1-2.6 0-1 .8-1.7 1.9-1.7h2.3a2.5 2.5 0 0 0 2.5-2.5C16.5 4.5 13 1.5 9 1.5z') + AF(ring(5, 8.8, 1.1) + ring(7.2, 5.2, 1.1) + ring(11.2, 5.2, 1.1)),
  'zo.color': '=z.mode',
  'z.portee': S('M1.5 6.5h3.5M1.5 11.5h3.5M1.5 6.5v5M13 6.5h3.5v5H13') + AF('M6.5 6.5h5v5h-5z') + A('M5.5 3.5v11M12.5 3.5v11'),
  'z.precision': S('M1.5 15.5l3-7 5-4.5 7-2') + A('M4.5 16.5C5 11 10 6.5 16.5 6'),
  'z.types': S('M6.5 4h10M6.5 9h10M6.5 14h10') + AF(ring(2.8, 4, 1.3) + ring(2.8, 9, 1.3) + ring(2.8, 14, 1.3)),
  'z.info': S(PAGE) + A('M8 9h1.5v4.5M7.5 13.5h4') + AF(ring(9, 6.8, 0.8)),
  'z.curseur': S('M1.5 13.5c4 0 3.5-9 7.5-9s3.5 9 7.5 9') + AF(ring(9, 4.5, 2)),
  'z.couches': S('M1.5 3.5h8M1.5 6.5h8M1.5 9.5h8M1.5 12.5h8M1.5 15.5h8M14 1.5v5M14 11.5v5') + A(ring(14, 9, 2.5)),
  'z.unecouche': S('M1.5 2.5h15M1.5 5.5h15M1.5 12.5h15M1.5 15.5h15') + AF(rect(1.5, 7.75, 15, 2.5, 1)),
  'z.buse': S('M1.5 16.5h15M3.5 1.5h11') + A(nozzle(9, 4.5) + 'M9 13v1.5'),
  'z.tete': S(rect(4, 1.5, 10, 8.5) + ring(9, 5.7, 2)) + A('M7 10v2.5L8.5 15h1l1.5-2.5V10'),
  'zo.edition': S('M1.5 15.5c4.5 0 4-7.5 6-9M10.5 6.5c2 1.5 1.5 9 6 9') + A('M3.5 4.5h3.5M11 4.5h3.5') + AF(rect(7, 2.5, 4, 4, 0.5) + ring(2.5, 4.5, 1.2) + ring(15.5, 4.5, 1.2)),
  'zo.fonction': S('M2.5 1.5v14h14') + A('M4.5 13c5 0 4-9 11.5-10'),
  // Multi-axes
  'y.conf': S('M1.5 16.5C5 10 13 10 16.5 16.5z') + A('M1.5 12.5C5 6 13 6 16.5 12.5M9 7.5v-5M3.8 9.5L1.5 5.8M14.2 9.5l2.3-3.7'),
  'y.angle': S('M15.5 1.5v15h-14') + A('M15.5 16.5L6 2.5M11.7 10.9a6.8 6.8 0 0 1 3.8-1.2'),
  'y.long': S('M3.5 1.5h6v6l-2 6h-2l-2-6z') + A('M12.5 1.5h4M12.5 13.5h4M14.5 1.5v12'),
  'y.inter': S('M1.5 5.5c4-4 11-4 15 0M1.5 15.5c4-4 11-4 15 0') + A('M1.5 10.5c1-1 2-1.7 3.2-2.2M7 7.7c1.3-.3 2.7-.3 4 0M13.3 8.3c1.2.5 2.2 1.2 3.2 2.2'),
  // Appareil
  'ap.saut': S(rect(1.5, 1.5, 15, 15) + rect(4, 4, 4, 4, 0.5)) + A('M10 10l4 4M14 10l-4 4'),
  'ap.plugin': S('M5.5 7.5h7v2.5a3.5 3.5 0 0 1-7 0zM9 13.5v3') + A('M7 7.5v-5M11 7.5v-5'),
};

/* Groupes de réglages de Traitement à dessiner ou à séparer. */
const GROUPES = {
  'Multi-axes/Lissage des couches': S('M1.5 6.5l3-3 3 3 3-3 3 3 3-3') + A('M1.5 10.5c3.5-2 11.5-2 15 0M1.5 14.5c3.5-2 11.5-2 15 0'),
  'Multi-axes/Orientation de la tête': S('M9 9.5V1.5M1.5 16.5h15', 'stroke-dasharray="2 2"') + A('M8.5 15.5l1-3.2 4.5-7.5 3 1.8-4.5 7.5z') + A('M9 4.5c1.5-.8 2.5-.7 3.5-.2'),
  'Multi-axes/Collisions': S('M3.5 1.5h5v4.5L6 9 3.5 6zM1.5 12.5h9v4h-9z') + A('M11 9l2-2M12 11h3M10 7V4.5'),
  'Multi-axes/Trajectoires': S('M4.5 14.5h8a2.75 2.75 0 0 0 0-5.5h-7a2.75 2.75 0 0 1 0-5.5h8') + AF(ring(3, 14.5, 1.6) + ring(15, 3.5, 1.6)),
  'Multi-axes/Déplacements': S(rect(1.5, 12.5, 5, 3, 0.5) + rect(11.5, 12.5, 5, 3, 0.5)) + A('M4 10.5C4.5 3 13.5 3 14 10.3', 'stroke-dasharray="2 2"') + A('M12 8.7l2 1.8 1.8-2'),
  'Multi-axes/Lissage non planaire': S('M1.5 16.5v-3h4v-4h4v-4h4v-4h3') + A('M1.5 10.5L12 1.5'),
  'Supports/Lissage des supports': S('M3.5 16.5V10M9 16.5V10M14.5 16.5V10M1.5 10h15') + A('M1.5 7.5h8M9 1.5h4v3l-1.5 2h-1L9 4.5z'),
  'Autres/G-code de changement du rôle de l’extrusion': S(CODE) + A('M9 12.5h7M14 10.5l2 2M16 15.5H9M11 17.3l-2-1.8'),
  'Autres/Scripts de post-traitement': S(PAGE_CUT + 'M5 8.5h4M5 11.5h3') + A('M11.5 10.5v6l5-3z'),
  'Autres/Plugin de pipeline de découpe': S('M1.5 5.5h3.5M1.5 13.5h3.5M5 3.5h3.5v4H5zM5 11.5h3.5v4H5z') + A('M8.5 5.5h2.5v8H8.5M11 9.5h1.5M12.5 7h4v5h-4z'),
};

/* Hors du catalogue : Modélisation, Édition du tracé, signes communs. [nom, glyphe actuel, dessin] */
const AILLEURS = {
  Modélisation: [
    ['Esquisse', 'g:pen-line', S('M5 8.5h11.5l-3 6H1.5z') + A('M7.5 11.5l.6-2.7L14 2.5l2 2-5.9 6.3z')],
    ['Extrusion', 'a:ExtrudeIcon', S('M5 11.5h11.5L13 16.5H1.5z') + A('M9 10.5v-9M5.5 5L9 1.5 12.5 5')],
    ['Révolution', 'g:rotate-cw', S('M9 1.5v15', 'stroke-dasharray="3 1.5 1 1.5"') + S('M9 4h3.5v3L11 9l1.5 2v3.5H9') + A('M6.5 5.5C0 7 0 11.5 6 12.5M4 10.5l2.2 2-2 2.2')],
    ['Congé', 'a:FilletIcon', S('M2.5 16.5v-3M13.5 2.5h3M16.5 2.5v14h-14') + A('M2.5 13.5a11 11 0 0 1 11-11')],
    ['Chanfrein', 'a:ChamferIcon', S('M2.5 16.5v-5M11.5 2.5h5M16.5 2.5v14h-14') + A('M2.5 11.5l9-9')],
    ['Symétrie', 'g:mirror', S('M6.5 3.5v11h-5z') + S('M11.5 3.5v11h5z', 'stroke-dasharray="2 1.5"') + A('M9 1.5v3M9 7.5v3M9 13.5v3')],
    ['Terminer l’esquisse', 'a:FinishSketchIcon', S('M4.5 5.5h9.5M1.5 14.5l3-9M1.5 14.5h6') + A('M8.5 12l3 3 5-6.5')],
    ['Ligne', 'g:minus', S('M3.5 14.5l11-11') + AF(ring(3, 15, 1.5) + ring(15, 3, 1.5))],
    ['Rectangle', 'g:square', S('M3 4h12v10H3z') + AF(ring(3, 4, 1.5) + ring(15, 14, 1.5))],
    ['Cercle', 'g:circle', S(ring(9, 9, 6.5)) + AF(ring(9, 9, 1.3) + ring(15.5, 9, 1.5))],
    ['Triangle', 'g:triangle', S('M9 3l6.5 12h-13z') + AF(ring(9, 3, 1.5) + ring(15.5, 15, 1.5) + ring(2.5, 15, 1.5))],
    ['Courbe', 'g:waves', S('M2.5 14c3-14 9.5 3 13-10') + AF(ring(2.5, 14.5, 1.5) + ring(15.5, 3.5, 1.5))],
    ['Sélection : corps', '', AF(hex(7.5, 7.5, 6)) + S(cube(7.5, 7.5, 6)) + A('M11.5 10l2 6.5 1.3-2.7 2.7-1.3z')],
    ['Sélection : face', '', AF(face(7.5, 7.5, 6, 'gauche')) + S(cube(7.5, 7.5, 6)) + A('M11.5 10l2 6.5 1.3-2.7 2.7-1.3z')],
    ['Sélection : arête', '', S(cube(7.5, 7.5, 6)) + A('M7.5 7.5v6', 'style="stroke-width:2.5"') + A('M11.5 10l2 6.5 1.3-2.7 2.7-1.3z')],
    ['Sélection : sommet', '', S(cube(7.5, 7.5, 6)) + AF(ring(7.5, 7.5, 2)) + A('M11.5 10l2 6.5 1.3-2.7 2.7-1.3z')],
    ['Choisir une référence', 'g:pointer-select', S('M6 13.5H3.5a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1V6') + A('M8 7.5l3 9 1.5-4 4-1.5z')],
  ],
  'Édition du tracé': [
    ['Nœud', 'a:StackedCurvesIcon', S('M1.5 5.5c4-4 11-4 15 0M1.5 14c4-4 11-4 15 0') + AF(rect(7, 5.5, 4, 4, 0.5))],
    ['Rogner', 'a:TrimmingIcon', S('M1.5 9h4M12.5 9h4') + A('M6.5 3.5v11M11.5 3.5v11') + S('M8 9h2', 'stroke-dasharray="1 1"')],
    ['Supprimer le nœud', 'a:DeleteIcon', S(BIN) + A('M7.5 7.5v6M10.5 7.5v6')],
    ['Enregistrer l’édition', 'g:save', S('M14.5 15.5h-11a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1h9l3 3v9a1 1 0 0 1-1 1zM6 2.5v3h5v-3') + A('M5.5 15.5v-5h7v5')],
  ],
  'Signes communs': [
    ['Fermer', 'g:x', S('M4.5 4.5l9 9M13.5 4.5l-9 9')],
    ['Valider', 'g:check', A('M3.5 9.5l3.5 3.5 7.5-8')],
    ['Entrer, sous-menu', 'g:chevron-right', S('M7 5l4 4-4 4')],
    ['Revenir', 'g:arrow-left', S('M15.5 9h-13M6.5 5l-4 4 4 4')],
    ['Ajouter', 'g:plus', S('M9 3.5v11M3.5 9h11')],
    ['Retirer', 'g:minus', S('M3.5 9h11')],
    ['Autres actions', 'g:more-horizontal', SF(ring(3.5, 9, 1.3) + ring(9, 9, 1.3) + ring(14.5, 9, 1.3))],
    ['Poignée', 'g:grip-vertical', SF([4, 9, 14].map((y) => ring(6.5, y, 1.1) + ring(11.5, y, 1.1)).join(''))],
    ['Enregistrer le G-code', 'g:download', DESSINS['e.gcode']],
    ['Utilisateur', 'g:user', S('M2.5 16.5c0-4 2.5-6 6.5-6s6.5 2 6.5 6') + A(ring(9, 5, 3))],
    ['Modifier', 'g:pencil', S('M2.5 15.5l.8-3.8L12 3l3 3-8.7 8.7z') + A('M10 5l3 3')],
    ['Revenir à la valeur d’origine', 'g:rotate-ccw', S('M3.2 6A7 7 0 1 1 2.2 10.5') + A('M2.5 2v4.2h4.2') + AF(ring(9, 9, 1.4))],
    ['Modèle sans couches détectées', 'g:scan-search', S(CORNERS) + A(`${ring(8, 8, 3)}M10.2 10.2l3 3`)],
    ['Objets du projet', 'g:box', S(cube(9, 9, 7.5))],
  ],
};
