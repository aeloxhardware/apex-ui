/**
 * Points de l'animation « micro en panne » de la sphère de l'Assistant : un microphone barré d'un trait
 * rouge, dessiné en points. La densité reprend celle de l'état « Computer Use » (flèche) de la bibliothèque
 * `thinking-orbs` : environ 1 000 points, plus fins quand la sphère est petite.
 *
 * Les coordonnées sont dans le disque unité (la sphère vaut 1), x vers la droite, y vers le bas.
 */

export interface MicOffDot {
  x: number;
  y: number;
  /** Point du trait rouge (les autres sont dans la couleur du texte). */
  slash: boolean;
}

/** Nombre de points de l'état « using » de `thinking-orbs` (flèche de curseur) : `max(4, 1000 / taille) × taille`. */
export const USING_DOT_COUNT = 1000;

const CAPSULE = { halfWidth: 0.2, top: -0.66, bottom: 0.08 } as const;
const CRADLE = { cx: 0, cy: 0.02, inner: 0.42, outer: 0.51 } as const;
const STEM = { halfWidth: 0.045, top: 0.5, bottom: 0.76 } as const;
const FOOT = { halfWidth: 0.26, top: 0.72, bottom: 0.8 } as const;
/** Trait barré : de l'angle haut gauche à l'angle bas droit, et vide laissé autour dans le dessin du micro. */
const SLASH = { reach: 0.7, halfWidth: 0.055, gap: 0.14 } as const;

/** Distance d'un point à la diagonale du trait (le trait suit y = x). */
const slashDistance = (x: number, y: number): number => Math.abs(x - y) / Math.SQRT2;

function inCapsule(x: number, y: number): boolean {
  const r = CAPSULE.halfWidth;
  if (Math.abs(x) > r || y < CAPSULE.top || y > CAPSULE.bottom) return false;
  if (y < CAPSULE.top + r) return Math.hypot(x, y - (CAPSULE.top + r)) <= r;
  if (y > CAPSULE.bottom - r) return Math.hypot(x, y - (CAPSULE.bottom - r)) <= r;
  return true;
}

function inCradle(x: number, y: number): boolean {
  const d = Math.hypot(x - CRADLE.cx, y - CRADLE.cy);
  return y >= CRADLE.cy && d >= CRADLE.inner && d <= CRADLE.outer;
}

const inBox = (x: number, y: number, b: { halfWidth: number; top: number; bottom: number }): boolean =>
  Math.abs(x) <= b.halfWidth && y >= b.top && y <= b.bottom;

const inMic = (x: number, y: number): boolean => inCapsule(x, y) || inCradle(x, y) || inBox(x, y, STEM) || inBox(x, y, FOOT);

const inSlash = (x: number, y: number): boolean =>
  slashDistance(x, y) <= SLASH.halfWidth && Math.abs(x) <= SLASH.reach && Math.abs(y) <= SLASH.reach;

/** Points d'une grille en quinconce de pas `pitch` qui tombent dans le dessin. */
function sample(pitch: number): MicOffDot[] {
  const dots: MicOffDot[] = [];
  const rowStep = (pitch * Math.sqrt(3)) / 2;
  for (let row = 0, y = -1; y <= 1; row++, y = -1 + row * rowStep) {
    for (let x = -1 + (row % 2) * (pitch / 2); x <= 1; x += pitch) {
      if (inSlash(x, y)) dots.push({ x, y, slash: true });
      else if (inMic(x, y) && slashDistance(x, y) > SLASH.gap) dots.push({ x, y, slash: false });
    }
  }
  return dots;
}

/** Dessin du micro barré avec à peu près `target` points (recherche du pas de la grille par dichotomie). */
export function micOffDots(target: number = USING_DOT_COUNT): MicOffDot[] {
  let low = 0.01;
  let high = 0.2;
  let best = sample((low + high) / 2);
  for (let i = 0; i < 24; i++) {
    const pitch = (low + high) / 2;
    best = sample(pitch);
    if (best.length > target) low = pitch;
    else high = pitch;
  }
  return best;
}
