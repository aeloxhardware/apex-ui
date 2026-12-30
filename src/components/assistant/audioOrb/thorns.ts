/**
 * Épines de la sphère quand l'Assistant refuse une demande (décision de l'utilisateur, 2026-12-28) : de fines pointes sortent d'une
 * quarantaine de points, chacune tremblant à son rythme et s'allongeant avec la voix. Calcul pur, sur l'image de `OrbModel`.
 */

const COUNT = 40;
/** Sortie et rentrée des épines, ms. */
const GROW_MS = 260;
/** Tremblement de chaque pointe, battements par seconde : sous 3 (WCAG 2.3.1), et déphasés d'une pointe à l'autre. */
export const THORN_HZ = 2.8;

/** Force des épines (0 à 1) à l'image suivante. */
export const stepThorns = (strength: number, active: boolean, dtMs: number): number =>
  Math.min(1, Math.max(0, strength + ((active ? 1 : -1) * Math.max(0, dtMs)) / GROW_MS));

interface ThornShape {
  /** Image de `OrbModel` : (x, y, rayon, opacité) par point. */
  frame: Float32Array;
  centre: number;
  strength: number;
  timeS: number;
  /** Force de la voix, 0 à 1. */
  energy: number;
}

/** Une pointe partant du point (`x`, `y`) vers l'extérieur, ou '' pour un point vu de face (sa pointe viendrait vers l'œil). */
function thorn({ centre, strength, timeS, energy }: ThornShape, x: number, y: number, phase: number): string {
  const distance = Math.hypot(x - centre, y - centre);
  if (distance < centre * 0.2) return '';
  const [ux, uy] = [(x - centre) / distance, (y - centre) / distance];
  const shake = 0.6 + 0.4 * Math.sin(2 * Math.PI * THORN_HZ * timeS + phase);
  const side = Math.min(1, distance / (centre * 0.6)); // raccourci en perspective
  const reach = Math.min(centre * 0.99, distance + centre * 0.3 * strength * shake * side * (0.75 + 0.5 * energy));
  const half = centre * 0.04;
  const point = (px: number, py: number) => `${px.toFixed(1)} ${py.toFixed(1)}`;
  return `M${point(x - uy * half, y + ux * half)}L${point(centre + ux * reach, centre + uy * reach)}L${point(x + uy * half, y - ux * half)}Z`;
}

/** Tracé SVG de toutes les épines ('' sans épine). */
export function thornPath(shape: ThornShape): string {
  if (shape.strength <= 0) return '';
  const points = shape.frame.length / 4;
  const step = points / COUNT;
  let path = '';
  for (let n = 0; n < COUNT; n++) {
    const i = Math.floor(n * step) * 4;
    path += thorn(shape, shape.frame[i] ?? 0, shape.frame[i + 1] ?? 0, n * 2.4);
  }
  return path;
}
