/**
 * Sphère de points réagissant au son : « orb » par défaut de @yogesharc/thinking-orbs (MIT, voir ./LICENSE), reprise du
 * visualiseur audio de l'utilisateur (`music-visualizer`, `orbCore.ts`) et réécrite ici (mêmes formules, découpées pour les
 * limites de complexité d'Apex) :
 *  - même sphère de points (spirale de Fibonacci), même profondeur (taille + opacité) ;
 *  - sans signal : la sphère d'origine, lisse, qui tourne ;
 *  - avec de la voix, chaque bande fait quelque chose de différent (voir `WAVES`) ;
 *  - déformation RÉGULIÈRE : ondes périodiques, purement radiales, les points restent régulièrement espacés.
 *
 * Calcul pur, sans DOM : `OrbModel.step` remplit `frame` (x, y, rayon, opacité de chaque point).
 */
import { SPECTRUM_SIZE, type Levels } from '@/utils/assistantLevels';

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const PERIOD = 6500 * 6; // ms pour un tour : 6 fois plus lent que l'orb d'origine
const DENSITY = 4; // points par unité de taille, comme l'orb d'origine

export interface OrbModelOptions {
  /** Largeur et hauteur du dessin (unités du viewBox). */
  size?: number;
  /** Nombre de points, en multiple du nombre réglé d'origine. */
  density?: number;
  /** Taille des points, en multiple de la taille réglée d'origine. */
  dotSize?: number;
  /** Inclinaison en degrés (0 de profil, 90 vue de dessus). */
  tilt?: number;
  /** Vitesse de rotation (1 = d'origine). */
  speed?: number;
  /** La sphère ne tourne pas (mouvement réduit) mais réagit toujours au son. */
  still?: boolean;
}

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const at = (values: ArrayLike<number>, index: number): number => values[index] ?? 0;

/**
 * Une onde par bande (indice dans `Levels.bands`), toutes d'amplitude nulle sans signal :
 *  1 grave : 2 lobes autour de l'équateur · 2 bas-médium : 3 lobes · 3 médium : anneaux de latitude qui voyagent ·
 *  4 haut-médium : spirale douce · 5 présence : 4 lobes, fine.
 * (bande 0 : respiration globale ; 6 : taille des points ; 7 : onde de brillance, dans `OrbModel.step`.)
 */
const WAVES: readonly { band: number; amp: number; shape: (lon: number, lat: number, cosLat: number, t: number) => number }[] = [
  { band: 1, amp: 0.15, shape: (lon, _lat, cosLat, t) => Math.cos(2 * lon - t * 0.7) * cosLat * cosLat },
  { band: 2, amp: 0.1, shape: (lon, _lat, cosLat, t) => Math.cos(3 * lon + t * 0.5) * cosLat * cosLat * cosLat },
  { band: 3, amp: 0.07, shape: (_lon, lat, _cosLat, t) => Math.sin(3 * lat - t * 1.1) },
  { band: 4, amp: 0.05, shape: (lon, lat, _cosLat, t) => Math.sin(2 * lat + lon - t * 1.2) },
  { band: 5, amp: 0.035, shape: (lon, _lat, cosLat, t) => Math.cos(4 * lon - t * 0.9) * cosLat * cosLat },
];

/** Points de la sphère unité et, pour chacun, ses coordonnées sphériques (calculées une fois : les ondes y sont attachées). */
function buildGeometry(count: number) {
  const px = new Float32Array(count);
  const py = new Float32Array(count);
  const pz = new Float32Array(count);
  const lat = new Float32Array(count);
  const lon = new Float32Array(count);
  const cosLat = new Float32Array(count);
  const specAt = new Float32Array(count); // position dans le spectre : équateur = graves, pôles = aigus
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    const theta = i * GOLDEN;
    px[i] = r * Math.cos(theta);
    py[i] = y;
    pz[i] = r * Math.sin(theta);
    lat[i] = Math.asin(y);
    lon[i] = Math.atan2(pz[i] ?? 0, px[i] ?? 0);
    cosLat[i] = Math.cos(lat[i] ?? 0);
    specAt[i] = Math.pow(Math.abs(y), 0.9) * (SPECTRUM_SIZE - 1);
  }
  return { px, py, pz, lat, lon, cosLat, specAt };
}

export class OrbModel {
  readonly size: number;
  readonly count: number;
  /** Dernière image calculée : (x, y, rayon, opacité) par point, en unités du viewBox. */
  readonly frame: Float32Array;
  private readonly geometry: ReturnType<typeof buildGeometry>;
  private readonly centre: number;
  private readonly baseRadius: number;
  private readonly dotRadius: number;
  private readonly sinTilt: number;
  private readonly cosTilt: number;
  private readonly speed: number;
  private readonly still: boolean;
  private clock = 0; // ms : fait avancer les ondes, un peu plus vite avec l'énergie
  private spin = 0; // ms de rotation
  /** Force des épines (0 à 1, `thorns.ts`) : la sphère se resserre pour leur faire place et ses points se hérissent un à un. */
  thorns = 0;

  constructor({ size = 720, density = 1, dotSize = 1, tilt = 20, speed = 1, still = false }: OrbModelOptions = {}) {
    this.size = size;
    this.count = Math.max(8, Math.round(size * DENSITY * density));
    this.geometry = buildGeometry(this.count);
    this.frame = new Float32Array(this.count * 4);
    this.centre = size / 2;
    this.baseRadius = this.centre * 0.8;
    this.dotRadius = (size / 64) ** 0.6 * (0.72 * Math.sqrt(4 / DENSITY)) * dotSize;
    const pitch = (tilt * Math.PI) / 180;
    this.sinTilt = Math.sin(pitch);
    this.cosTilt = Math.cos(pitch);
    this.speed = speed;
    this.still = still;
  }

  /** Rayon relatif du point i : somme des ondes de chaque bande, plus le spectre peint par latitude. */
  private radiusOf(i: number, levels: Levels, t: number): number {
    const { lon, lat, cosLat, specAt } = this.geometry;
    let n = 0;
    for (const wave of WAVES) {
      const level = at(levels.bands, wave.band);
      if (level > 1e-4) n += level * wave.amp * wave.shape(at(lon, i), at(lat, i), at(cosLat, i), t);
    }
    const u = at(specAt, i);
    const i0 = Math.floor(u);
    const next = Math.min(SPECTRUM_SIZE - 1, i0 + 1);
    n += ((at(levels.spectrum, i0) * (1 - (u - i0)) + at(levels.spectrum, next) * (u - i0)) / 255) * 0.04;
    n = 0.22 * Math.tanh(n / 0.22); // plafond progressif : la sphère reste dans le cadre
    const bristle = this.thorns * 0.07 * Math.sin(i * 12.9898 + t * 9); // point par point
    return (1 + n + bristle) * (1 + at(levels.bands, 0) * 0.08);
  }

  /** Projette le point i (déjà déformé par `rad`) : rotation, inclinaison, profondeur -> écrit dans `frame`. */
  private project(i: number, rad: number, yaw: number, scale: number, levels: Levels, t: number): void {
    const { px, py, pz, lon } = this.geometry;
    const x = at(px, i) * rad;
    const y = at(py, i) * rad;
    const z = at(pz, i) * rad;
    const sy = Math.sin(yaw);
    const cy = Math.cos(yaw);
    const z1 = -x * sy + z * cy;
    const vx = x * cy + z * sy;
    const vy = y * this.cosTilt - z1 * this.sinTilt;
    const vz = y * this.sinTilt + z1 * this.cosTilt;
    const depth = Math.min(1, (vz + 1) / 2);
    const treble = at(levels.bands, 6);
    const air = at(levels.bands, 7);
    let radius = (0.5 + 1.4 * depth) * this.dotRadius;
    let alpha = Math.max(0, (depth - 0.3) / 0.7); // opacité d'origine
    if (treble > 1e-3) radius *= 1 + treble * 0.15; // aigus : les points gonflent légèrement
    if (air > 1e-3) alpha += (1 - alpha) * air * 0.35 * (0.5 + 0.5 * Math.sin(6 * at(lon, i) + t * 3)); // air : onde de brillance
    const o = i * 4;
    this.frame[o] = this.centre + vx * scale;
    this.frame[o + 1] = this.centre - vy * scale;
    this.frame[o + 2] = Math.max(0.45, radius); // un point ne descend jamais sous 0,45 px (sinon : voile gris)
    this.frame[o + 3] = alpha;
  }

  /** Avance de `dtMs` avec ces niveaux et calcule l'image. */
  step(dtMs: number, levels: Levels): void {
    this.clock += dtMs * (0.5 + 0.5 * levels.energy);
    if (!this.still) this.spin += dtMs * this.speed * (1 + 0.5 * at(levels.bands, 3) + 0.5 * at(levels.bands, 1));
    const t = this.clock / 1000;
    const yaw = (this.spin / PERIOD) * TAU;
    const scale = this.baseRadius * (1 - 0.1 * smoothstep(0, 0.3, levels.energy)) * (1 - 0.18 * this.thorns);
    for (let i = 0; i < this.count; i++) this.project(i, this.radiusOf(i, levels, t), yaw, scale, levels, t);
  }
}
