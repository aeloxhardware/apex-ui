/**
 * Le bouclier de points de l'Assistant devenu humain (ADR 0022) : un moyeu sort de son poing, dix lames s'y déploient en éventail,
 * puis deux autres rangs glissent de dessous et se verrouillent. Logique pure.
 */

/** Rayon du bouclier ouvert (px). */
export const SHIELD_PX = 112;
export const PLATES = 10;
/** Rangs de lames, du moyeu au bord : rayons (1 : le bord). */
export const LAYERS = [
  [0.2, 0.45],
  [0.47, 0.72],
  [0.74, 1],
] as const;
const HUB = 0.17;
/** Il s'ouvre et se referme à vitesse constante (s). */
export const OPEN_S = 0.75;
/** Calendrier de l'ouverture, en part de sa durée : le moyeu, l'éventail de chaque rang, puis la sortie de chaque rang. */
export const TIMES = { hub: [0, 0.16], fan: [0.14, 0.56], slides: [[0.14, 0.16], [0.54, 0.74], [0.74, 0.94]] } as const; // prettier-ignore

/** L'éclat d'un choc s'éteint en ce temps (s). */
const GLOW_S = 0.5;
/** Écart entre deux points (part du rayon). */
const GAP = 0.031;

/** Points des lames : rayon, angle depuis le milieu de sa lame, rang (-1 : le moyeu), lame, bord de lame (1) ou non. */
export function shieldDots(): Float32Array {
  const out: number[] = [];
  for (let r = 0; r <= HUB; r += GAP) {
    const n = Math.max(1, Math.round((2 * Math.PI * r) / GAP));
    for (let i = 0; i < n; i++) out.push(r, (2 * Math.PI * i) / n, -1, 0, r > HUB - 1.5 * GAP ? 1 : 0);
  }
  const half = Math.PI / PLATES;
  LAYERS.forEach(([from, to], layer) => {
    const rows = Math.round((to - from) / GAP);
    for (let plate = 0; plate < PLATES; plate++) {
      for (let row = 0; row <= rows; row++) {
        const r = from + ((to - from) * row) / rows;
        const reach = half - 0.016 / r; // un jour entre deux lames
        const n = Math.max(2, Math.round((2 * reach * r) / GAP));
        for (let i = 0; i <= n; i++) {
          const isEdge = row === 0 || row === rows || i === 0 || i === n;
          out.push(r, reach * ((2 * i) / n - 1), layer, plate, isEdge ? 1 : 0);
        }
      }
    }
  });
  return new Float32Array(out);
}

export interface ShieldState {
  /** 0 rangé, 1 verrouillé. */
  open: number;
  /** Éclat du dernier choc (0 à 1), et le temps passé depuis (s). */
  glow: number;
  since: number;
}

export function createShield() {
  let [open, since] = [0, 99];
  return {
    step: (dt: number, wanted: boolean) => {
      open = Math.min(1, Math.max(0, open + (wanted ? dt : -dt) / OPEN_S));
      since += dt;
    },
    hit: () => (since = 0),
    now: (): ShieldState => ({ open, since, glow: Math.max(0, 1 - since / GLOW_S) ** 2 }),
  };
}
