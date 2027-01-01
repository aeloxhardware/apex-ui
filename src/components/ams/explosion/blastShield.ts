// Le bouclier de l'Assistant devenu humain, vu de l'explosion (ADR 0022) : rien ne le traverse. Le feu s'écrase dessus et s'en va sur
// les côtés, et ce qui passerait derrière est écarté. Même repère que blastSimulation.ts ; sans bouclier, rien n'y touche.
import type { Puff } from './blastSimulation';

export interface Wall {
  x: number;
  y: number;
  /** Vers où il fait face (unitaire). */
  nx: number;
  ny: number;
  radius: number;
  /** 0 rangé, 1 ouvert. */
  strength: number;
}

/** L'abri s'élargit derrière lui, et s'arrête à cette distance (rayons de bouclier). */
const FLARE = 0.5;
const DEPTH = 3;
/** Vitesses auxquelles la matière est ramenée devant, ou écartée sur le côté (hauteurs de champignon par seconde). */
const FRONT_SPEED = 3.2;
const ASIDE_SPEED = 0.9;
/** Ce qui frappe de face repart en partie le long du bouclier. */
const SPREAD = 0.5;

/** Place d'un point vue du bouclier : devant lui (positif) ou derrière, et le long de lui. */
const seenFrom = ({ x, y, nx, ny }: Wall, px: number, py: number) => ({
  ahead: (px - x) * nx + (py - y) * ny,
  along: (py - y) * nx - (px - x) * ny,
});

const isBehind = (wall: Wall, ahead: number, along: number, margin: number) =>
  ahead < margin && ahead > -DEPTH * wall.radius && Math.abs(along) < wall.radius + margin + FLARE * Math.max(0, -ahead);

/** Arrête cette bouffée, ou l'écarte de derrière le bouclier. */
export function stopPuff(b: Puff, wall: Wall, dt: number) {
  const { ahead, along } = seenFrom(wall, b.x, b.y);
  const keep = 0.6 * b.radius;
  if (wall.strength < 0.5 || !isBehind(wall, ahead, along, keep)) return;
  const { nx, ny } = wall;
  const side = along < 0 ? -1 : 1;
  const inward = Math.min(0, b.vx * nx + b.vy * ny);
  const isAtFace = ahead > -0.4 * wall.radius;
  const forward = isAtFace ? Math.min(keep - ahead, FRONT_SPEED * dt) : 0;
  const aside = isAtFace ? 0 : side * ASIDE_SPEED * dt;
  b.x += nx * forward - ny * aside;
  b.y += ny * forward + nx * aside;
  b.vx -= inward * (nx - SPREAD * side * ny);
  b.vy -= inward * (ny + SPREAD * side * nx);
}

/** Efface les particules qui seraient passées derrière ; `stride` nombres par dessin, l'opacité en `veil`. */
export function hideBehind(marks: number[], wall: Wall, stride: number, veil: number) {
  for (let i = 0; i + stride <= marks.length; i += stride) {
    const { ahead, along } = seenFrom(wall, marks[i] ?? 0, marks[i + 1] ?? 0);
    if (isBehind(wall, ahead, along, 0)) marks[i + veil] = (marks[i + veil] ?? 0) * (1 - wall.strength);
  }
}
