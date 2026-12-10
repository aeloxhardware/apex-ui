// Animation du logo Apex : image à l'instant t (ms). Pur calcul, sans DOM : le composant ApexLogo ne fait que l'afficher.

type Pt = readonly [number, number];

/** Boîte de dessin du logo (le tracé déborde un peu de 0..1160 × 0..1022). */
export const LOGO_VIEWBOX = '-20 -20 1252 1062';
export const LOGO_ASPECT = 1252 / 1062;

const CADRE_D =
  'M0 1022L580 17.41L781.84 367L647.6 444.5L588.66 342.41L294.45 852L882.87 852L817.92 739.5L952.15 662L1160 1022Z';
const TRIANGLE: readonly [Pt, Pt, Pt] = [
  [0, 1022],
  [580, 17.41],
  [1160, 1022],
];
const SIDE_LENGTH = 1160;
const SIDE_WIDTH = 196;

// Chronologie en ms : [début, durée].
const CADRE: readonly [number, number] = [0, 800];
const FLECHE: readonly [number, number] = [600, 500];
const GRAND: readonly [number, number] = [800, 800];

/** Durée totale de l'animation (ms). */
export const LOGO_ANIMATION_MS = Math.max(CADRE[0] + CADRE[1], FLECHE[0] + FLECHE[1], GRAND[0] + GRAND[1]);

export interface LogoFrame {
  /** Points des trois côtés du triangle qui se trace (masque du tracé). */
  sides: string[];
  /** Le tracé animé du cadre n'est visible que pendant sa construction. */
  traceVisible: boolean;
  /** Le cadre complet prend le relais une fois le tracé fini. */
  cadreVisible: boolean;
  cadreD: string;
  flecheD: string;
  flecheTransform: string;
  flecheOpacity: number;
}

const segment = (t: number, [start, duration]: readonly [number, number]) =>
  Math.min(1, Math.max(0, (t - start) / duration));
const mix = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeBack = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const unit = (from: Pt, to: Pt): Pt => [(to[0] - from[0]) / SIDE_LENGTH, (to[1] - from[1]) / SIDE_LENGTH];

function sidePolygon(index: number, progress: number): string {
  const p = TRIANGLE[index % 3] as Pt;
  const q = TRIANGLE[(index + 1) % 3] as Pt;
  const r = TRIANGLE[(index + 2) % 3] as Pt;
  const w = Math.min(SIDE_WIDTH, progress * SIDE_LENGTH);
  const x = mix(p, q, progress);
  const dq = unit(q, r);
  const dr = unit(p, r);
  const pts: Pt[] = [p, x, [x[0] + dq[0] * w, x[1] + dq[1] * w], [p[0] + dr[0] * w, p[1] + dr[1] * w]];
  return pts.map((pt) => pt.join(',')).join(' ');
}

/** L'image du logo à l'instant `t` (ms depuis le début) ; à partir de LOGO_ANIMATION_MS, le logo fini. */
export function logoFrame(t: number): LogoFrame {
  const c = easeInOut(segment(t, CADRE));
  const a = segment(t, FLECHE);
  const m = easeInOut(segment(t, GRAND));
  const coude = mix([910.3, 489.5], [1025, 440], m);
  const bas = mix([970.46, 593.7], [1205.03, 1000], m);
  const haut = mix([850.14, 385.3], [627.68, 0], m);
  const d = 380 * (1 - easeBack(a));
  return {
    sides: [0, 1, 2].map((i) => sidePolygon(i, c)),
    traceVisible: c > 0 && c < 1,
    cadreVisible: c >= 1,
    cadreD: CADRE_D,
    flecheD: `M${coude}L${bas}L970.46 593.7L749.62 721.2L796.27 802L381.05 802L588.66 442.41L629.3 512.8L850.14 385.3L${haut}Z`,
    flecheTransform: `translate(${0.866 * d} ${-0.5 * d})`,
    flecheOpacity: Math.min(1, a * 3),
  };
}
