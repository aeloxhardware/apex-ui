/** Ce que l'Assistant voit de l'interface : il lit la fenêtre à l'instant où il cherche où aller, et ne garde rien. */
import { emitApex } from '@/events/apexEvents';
import type { PlaceKind } from '@/utils/explorer/explorerPhrases';
import type { Sight } from '@/utils/explorer/explorerMind';

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Spot {
  x: number;
  y: number;
  /** Modèle à examiner, s'il y en a un ici, et son cadre à l'écran. */
  model?: number;
  box?: Box;
  /** Ce qu'il regarde d'ici. */
  look?: { x: number; y: number };
}

const centreOf = ({ x, y, width, height }: Box) => ({ x: x + width / 2, y: y + height / 2 });

/** Rayon qu'il occupe avec ses propulseurs (px). */
const REACH = 72;

const isVisible = (r: Box) =>
  r.width > 8 && r.height > 8 && r.x >= 0 && r.y >= 0 && r.x + r.width <= window.innerWidth && r.y + r.height <= window.innerHeight;

/** Se place à côté d'un élément, vers le milieu de la fenêtre, pour ne pas le cacher. */
export function besideBox(box: Box, view: { width: number; height: number }): { x: number; y: number } {
  const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
  const [dx, dy] = [view.width / 2 - cx, view.height / 2 - cy];
  const sideways = Math.abs(dx) / view.width >= Math.abs(dy) / view.height;
  if (sideways) return { x: cx + Math.sign(dx || 1) * (box.width / 2 + REACH), y: cy };
  return { x: cx, y: cy + Math.sign(dy || 1) * (box.height / 2 + REACH) };
}

/** Éléments visibles, au-dessus des autres, hors de l'Assistant lui-même. */
function find(selector: string, kind: PlaceKind): Sight<Spot>[] {
  const own = (el: Element) => el.closest('[data-apex-explorer], [data-assistant-side]') !== null;
  return [...document.querySelectorAll(selector)].flatMap((el, i) => {
    const box = el.getBoundingClientRect();
    if (own(el) || !isVisible(box)) return [];
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    if (!top || !(el.contains(top) || top.contains(el))) return [];
    return [
      {
        kind,
        key: `${kind}-${el.getAttribute('aria-label') ?? el.textContent?.slice(0, 24) ?? ''}-${i}`,
        spot: { ...besideBox(box, { width: window.innerWidth, height: window.innerHeight }), look: centreOf(box) },
      },
    ];
  });
}

interface SeenModel {
  id: number;
  box: Box;
}

function lookAtModels(): SeenModel[] {
  let seen: SeenModel[] = [];
  emitApex('apex-explorer-look', { reply: (models) => (seen = models) });
  return seen;
}

/** Position d'observation d'un modèle : au-dessus et à côté, jamais devant. */
function watchModel({ id, box }: SeenModel): Spot {
  const right = box.x + box.width / 2 < window.innerWidth / 2;
  const aside = Math.min(box.width / 2 + REACH + 20, window.innerWidth * 0.3);
  return {
    x: box.x + box.width / 2 + (right ? aside : -aside),
    y: box.y + Math.min(box.height * 0.3, 200),
    model: id,
    box,
    look: centreOf(box),
  };
}

/** Où il se tient à présent pour ce modèle, qui a pu bouger avec la caméra ; `null` s'il n'est plus visible. */
export function followModel(id: number): Spot | null {
  const seen = lookAtModels().find((m) => m.id === id);
  return seen ? watchModel(seen) : null;
}

/** Fumée d'explosion en ce point de la fenêtre (0 à 1). */
export function smokeAround({ x, y }: { x: number; y: number }): number {
  let found = 0;
  emitApex('apex-smoke-probe', { x, y, reply: (thickness) => (found = thickness) });
  return found;
}

/** Tout ce qui mérite un détour en ce moment. */
export function lookAround(): Sight<Spot>[] {
  const scene = document.querySelector('canvas')?.getBoundingClientRect();
  const { innerWidth: w, innerHeight: h } = window;
  const plate: Sight<Spot>[] =
    scene && isVisible(scene)
      ? [
          {
            kind: 'plate',
            key: 'plate',
            spot: { x: scene.x + scene.width * 0.55, y: scene.y + scene.height * 0.55, look: centreOf(scene) },
          },
        ]
      : [];
  return [
    ...lookAtModels().map((m): Sight<Spot> => ({ kind: 'model', key: `model-${m.id}`, spot: watchModel(m) })),
    ...plate,
    ...find('button:not(:disabled)', 'button'),
    ...find('[data-ams-box]', 'ams'),
    ...find('[role="slider"]', 'slider'),
    ...find('[data-apex-viewbox]', 'viewcube'),
    { kind: 'panel', key: 'panel', spot: { x: Math.min(w - REACH, 330), y: h * 0.62, look: { x: 120, y: h * 0.45 } } },
    { kind: 'menu', key: 'menu', spot: { x: w * 0.42, y: 130, look: { x: w * 0.42, y: 20 } } },
    { kind: 'edge', key: 'edge', spot: { x: w - 80, y: h * 0.4, look: { x: w + 300, y: h * 0.4 } } },
  ];
}

/** Outil de l'interface qui fait la même chose que la correction proposée. */
export function toolNamed(name: string): Element | null {
  const wanted = name.toLowerCase();
  const called = (el: Element) => `${el.getAttribute('aria-label') ?? ''} ${el.textContent ?? ''}`.toLowerCase();
  return (
    [...document.querySelectorAll('button')].find(
      (el) => !el.closest('[data-apex-explorer]') && called(el).includes(wanted) && isVisible(el.getBoundingClientRect()),
    ) ?? null
  );
}
