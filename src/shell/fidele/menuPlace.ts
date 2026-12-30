/**
 * Placement des menus. Un menu ouvert par un bouton se pose SUR ce bouton (coins confondus) et se déploie depuis lui ;
 * un sous-menu s'ouvre à côté de son entrée.
 */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Fitted {
  left: number;
  top: number;
  maxHeight: number;
  /** Le menu monte depuis le bouton : la place du bouton est en bas du panneau. */
  up: boolean;
  /** Départ du déploiement : retraits (haut, droite, bas, gauche) qui ne laissent voir que l'accroche. */
  from: readonly [number, number, number, number];
}

const EDGE = 8;

/**
 * Boîte d'un élément rapportée à la zone de l'interface : les menus y sont en position fixe, et elle commence sous la
 * barre de titre de l'application de bureau.
 */
export const inFrame = (box: Box, origin: { left: number; top: number }): Box => ({
  left: box.left - origin.left,
  top: box.top - origin.top,
  right: box.right - origin.left,
  bottom: box.bottom - origin.top,
});

/** La boîte élargie d'une marge : le menu entoure son bouton. */
export const around = (box: Box, margin: number): Box => ({
  left: box.left - margin,
  top: box.top - margin,
  right: box.right + margin,
  bottom: box.bottom + margin,
});

const insets = (hook: Box, left: number, top: number, size: Size): Fitted['from'] => [
  Math.max(0, hook.top - top),
  Math.max(0, left + size.width - hook.right),
  Math.max(0, top + size.height - hook.bottom),
  Math.max(0, hook.left - left),
];

/** Coin du menu sur le coin du bouton ; vers la gauche ou vers le haut s'il ne tient pas dans la fenêtre. */
export function placeOnAnchor(anchor: Box, size: Size, view: Size): Fitted {
  const flips = anchor.left + size.width + EDGE > view.width;
  const left = Math.max(EDGE, flips ? anchor.right - size.width : anchor.left);
  const below = view.height - EDGE - anchor.top;
  const above = anchor.bottom - EDGE;
  const up = size.height > below && above > below;
  const maxHeight = up ? above : below;
  const height = Math.min(size.height, maxHeight);
  const top = up ? anchor.bottom - height : anchor.top;
  return { left, top, maxHeight, up, from: insets(anchor, left, top, { width: size.width, height }) };
}

/** Sous-menu : à droite de l'entrée (à gauche s'il ne tient pas), remonté au besoin. */
export function placeBeside(item: Box, size: Size, view: Size): Fitted {
  const flips = item.right + 4 + size.width + EDGE > view.width;
  const left = flips ? Math.max(EDGE, item.left - 4 - size.width) : item.right + 4;
  const maxHeight = view.height - 2 * EDGE;
  const height = Math.min(size.height, maxHeight);
  const top = Math.max(EDGE, Math.min(item.top - 6, view.height - height - EDGE));
  const edge = flips ? left + size.width : left;
  const hook = { left: edge, right: edge, top: item.top, bottom: item.bottom };
  return { left, top, maxHeight, up: false, from: insets(hook, left, top, { width: size.width, height }) };
}
