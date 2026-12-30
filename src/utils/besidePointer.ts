interface Size {
  width: number;
  height: number;
}

const GAP = 16;
const EDGE = 8;

/**
 * Place une bulle à côté de la souris sans couvrir ce qu'elle tient (`held`, centré sur elle) : du côté `prefer`, ou de l'autre si elle
 * sortirait de la fenêtre ; en hauteur, elle glisse le long du bord. Rend son coin haut gauche.
 */
export function besidePointer(
  at: { x: number; y: number },
  bubble: Size,
  held: Size,
  view: Size,
  prefer: 'left' | 'right' = 'right',
): { left: number; top: number } {
  const aside = held.width / 2 + GAP;
  const right = at.x + aside;
  const other = at.x - aside - bubble.width;
  const onRight = prefer === 'left' ? other < EDGE : right + bubble.width + EDGE <= view.width;
  const left = onRight ? right : other;
  const keep = (v: number, max: number) => Math.max(EDGE, Math.min(v, max - EDGE));
  return { left: keep(left, view.width - bubble.width), top: keep(at.y - bubble.height / 2, view.height - bubble.height) };
}
