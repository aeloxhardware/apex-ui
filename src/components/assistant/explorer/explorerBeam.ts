/**
 * Rayon du scanner : une nappe de lumière part du regard de l'Assistant et se pose sur le contour du modèle, des filets y courent,
 * et des points en reviennent, couleur de sa sphère : ce qu'il a lu. Il s'ouvre et se referme en éventail.
 */
import { ORB_DROPS } from '@/utils/orbFluid';
import { alongRim, foldRim, type RimPoint } from '@/utils/explorer/scanRay';

/** Temps d'ouverture et de fermeture (s). */
const OPEN_S = 0.45;
const RAYS = 9;
const GRAINS = 44;
/** Un point met ce temps à revenir (s). */
const TRIP_S = 1.5;
const TAU = 2 * Math.PI;

type Ink = CanvasRenderingContext2D;

interface Beam {
  eye: RimPoint;
  /** Contour visé, déjà replié selon l'ouverture. */
  rim: readonly RimPoint[];
  open: number;
  time: number;
}

/** Dégradé partagé par la nappe et les filets : vif à l'œil, plus doux sur le modèle. */
function glow(ink: Ink, { eye, rim }: Beam, near: number, far: number): CanvasGradient {
  const reach = Math.max(1, ...rim.map((p) => Math.hypot(p.x - eye.x, p.y - eye.y)));
  const fade = ink.createRadialGradient(eye.x, eye.y, 0, eye.x, eye.y, reach);
  fade.addColorStop(0, `rgba(190, 238, 255, ${near})`);
  fade.addColorStop(0.35, `rgba(90, 190, 255, ${(near + far) / 2.4})`);
  fade.addColorStop(1, `rgba(70, 150, 255, ${far})`);
  return fade;
}

/** Nappe : deux éventails l'un dans l'autre, pour un bord fondu. */
function drawSheet(ink: Ink, beam: Beam) {
  ink.fillStyle = glow(ink, beam, 0.3 * beam.open, 0.07 * beam.open);
  for (const inset of [0, 0.05]) {
    ink.beginPath();
    ink.moveTo(beam.eye.x, beam.eye.y);
    for (let i = 0; i <= 24; i++) {
      const p = alongRim(beam.rim, inset + (i / 24) * (1 - 2 * inset));
      ink.lineTo(p.x, p.y);
    }
    ink.fill();
  }
}

/** Filets de lumière, qui balaient le contour chacun à son rythme et se posent en un petit point clair. */
function drawRays(ink: Ink, beam: Beam) {
  const { eye, rim, open, time } = beam;
  ink.strokeStyle = glow(ink, beam, 0.75 * open, 0.3 * open);
  ink.fillStyle = `rgba(214, 246, 255, ${0.85 * open})`;
  ink.lineWidth = 1;
  for (let i = 0; i < RAYS; i++) {
    const p = alongRim(rim, (i + 0.5) / RAYS + (0.42 / RAYS) * Math.sin(time * (1.1 + 0.13 * i) + 2.1 * i));
    ink.beginPath();
    ink.moveTo(eye.x, eye.y);
    ink.lineTo(p.x, p.y);
    ink.stroke();
    ink.beginPath();
    ink.arc(p.x, p.y, 1.7, 0, TAU);
    ink.fill();
  }
}

/** Points lus sur le modèle, qui reviennent vers l'œil en accélérant. */
function drawGrains(ink: Ink, { eye, rim, open, time }: Beam) {
  for (let i = 0; i < GRAINS; i++) {
    const turn = time / TRIP_S + i / GRAINS;
    const t = turn % 1;
    // Un autre endroit du contour à chaque voyage.
    const p = alongRim(rim, (0.618034 * (i + GRAINS * Math.floor(turn))) % 1);
    const k = t * t * (1.6 - 0.6 * t);
    const { color } = ORB_DROPS[i % ORB_DROPS.length] ?? { color: '#9fe3ff' };
    ink.globalAlpha = open * Math.sin(Math.PI * Math.min(1, t * 1.04)) * 0.95;
    ink.fillStyle = color;
    ink.beginPath();
    ink.arc(p.x + (eye.x - p.x) * k, p.y + (eye.y - p.y) * k, 2.3 - 1.1 * k, 0, TAU);
    ink.fill();
  }
  ink.globalAlpha = 1;
}

export function createBeam(canvas: HTMLCanvasElement) {
  const ink = canvas.getContext('2d');
  if (!ink) return null;
  const density = Math.min(1.5, window.devicePixelRatio || 1);
  let goal: readonly RimPoint[] | null = null;
  let rim: readonly RimPoint[] = [];
  let [open, time] = [0, 0];
  const clear = () => {
    // Rien à l'écran hors d'un examen : le calque ne garde aucune mémoire.
    if (canvas.width > 1) canvas.width = canvas.height = 1;
  };
  const fit = () => {
    const [w, h] = [Math.round(window.innerWidth * density), Math.round(window.innerHeight * density)];
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    ink.setTransform(density, 0, 0, density, 0, 0);
    ink.clearRect(0, 0, window.innerWidth, window.innerHeight);
  };
  clear();
  return {
    aim: (next: readonly RimPoint[] | null) => {
      goal = next && next.length > 1 ? next : null;
      if (goal) rim = goal;
    },
    draw: (eye: RimPoint, dt: number) => {
      open = Math.min(1, Math.max(0, open + (goal ? dt : -dt) / OPEN_S));
      time += dt;
      if (open <= 0) {
        clear();
        return;
      }
      fit();
      const eased = open * open * (3 - 2 * open);
      const beam: Beam = { eye, rim: foldRim(rim, eased), open: eased, time };
      ink.globalCompositeOperation = 'lighter';
      drawSheet(ink, beam);
      drawRays(ink, beam);
      drawGrains(ink, beam);
    },
  };
}
