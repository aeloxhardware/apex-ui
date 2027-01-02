import { useCallback, useEffect, useRef } from 'react';
import { sectorAt, type Point } from './wheelGeometry';

/** En deçà, le doigt n'a pas glissé : il vient d'ouvrir le menu et peut se relever sans rien choisir. */
const SLIDE_SLOP_PX = 12;

interface Slide {
  /** Centre de la roue dans la fenêtre. */
  centre: Point;
  count: number;
  onSector: (index: number) => void;
  /** Liste des commandes de la famille ouverte. */
  panel: React.RefObject<HTMLElement | null>;
  /** Doigt déjà posé quand la roue apparaît, et le point de la fenêtre où il appuie. */
  pointerId: number | null;
  pressedAt: Point;
}

/** Commande de la liste sous le doigt. */
function commandAt(panel: HTMLElement | null, { x, y }: Point): HTMLElement | null {
  const under = document.elementFromPoint(x, y)?.closest<HTMLElement>('button');
  return under && panel?.contains(under) ? under : null;
}

/**
 * Le doigt glisse autour de la roue : le secteur qu'il touche s'ouvre ; il peut continuer jusqu'à une commande de la liste, qui
 * agit quand il se lève. Il peut aussi se lever n'importe où ailleurs : la roue reste ouverte, et un toucher suffit alors.
 * Renvoie `start`, pour reprendre le geste en reposant le doigt sur la roue.
 */
export function useWheelSlide(slide: Slide) {
  const latest = useRef(slide);
  latest.current = slide;
  const stop = useRef<() => void>(() => undefined);

  const start = useCallback((id: number, from: Point) => {
    stop.current();
    let moved = false;
    let hot: HTMLElement | null = null;
    const light = (next: HTMLElement | null) => {
      if (hot !== next) hot?.removeAttribute('data-hot');
      hot = next;
      hot?.setAttribute('data-hot', '');
    };
    const follow = (at: Point) => {
      const { centre, count, onSector, panel } = latest.current;
      light(commandAt(panel.current, at));
      if (hot || panel.current?.contains(document.elementFromPoint(at.x, at.y))) return;
      const sector = sectorAt({ x: at.x - centre.x, y: at.y - centre.y }, count);
      if (typeof sector === 'number') onSector(sector);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const at = { x: e.clientX, y: e.clientY };
      moved ||= Math.hypot(at.x - from.x, at.y - from.y) > SLIDE_SLOP_PX;
      if (moved) follow(at);
    };
    const onEnd = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const chosen = e.type === 'pointerup' && moved ? hot : null;
      stop.current();
      chosen?.click();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    stop.current = () => {
      light(null);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      stop.current = () => undefined;
    };
  }, []);

  const { pointerId } = slide;
  useEffect(() => {
    if (pointerId !== null) start(pointerId, latest.current.pressedAt);
    return () => stop.current();
  }, [pointerId, start]);
  return start;
}
