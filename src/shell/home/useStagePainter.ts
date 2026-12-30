import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { projectKey, type RecentProject } from '@/components/useRecentProjects';
import { createProjectImages, paintPixels, pngUrl } from '@/utils/projectImages';
import { CLICK_SLOP } from '@/utils/thumbnailOrbit';
import { StagePainter, type StageState } from './stagePainter';

const LOADING: StageState = { status: 'loading', progress: 0, embedded: null };

/** Le projet affiché a son propre fil : les miniatures ne le ralentissent pas. */
const images = createProjectImages();
const read = async (path: string) => window.apexDesktop?.readProject?.(path);

function showPixels(canvas: HTMLCanvasElement | null, pixels: Uint8ClampedArray, width: number, height: number) {
  if (!canvas) return;
  canvas.width = width;
  canvas.height = height;
  paintPixels(canvas, pixels);
}

/** Image PNG portée par un projet sans modèle ; son URL est rendue au départ. */
function useEmbeddedUrl(embedded: Uint8Array | null): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!embedded) return undefined;
    const next = pngUrl(embedded);
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(null);
    };
  }, [embedded]);
  return url;
}

/** Bouton gauche (ou doigt) glissé sur l'image : le modèle tourne. */
function useTurn(painter: StagePainter) {
  const last = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    last.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const from = last.current;
    if (!from) return;
    const [dx, dy] = [e.clientX - from.x, e.clientY - from.y];
    if (!from.moved && Math.hypot(dx, dy) < CLICK_SLOP) return;
    last.current = { x: e.clientX, y: e.clientY, moved: true };
    void painter.turn(dx, dy);
  };
  const stop = () => {
    last.current = null;
    void painter.rest();
  };
  return { onPointerDown, onPointerMove, onPointerUp: stop, onLostPointerCapture: stop };
}

/** Grande image du projet choisi, dessinée à la taille exacte où elle s'affiche. */
export function useStagePainter(project: RecentProject) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState(LOADING);
  const [painter] = useState(
    () =>
      new StagePainter(images, read, {
        size: () => {
          const ratio = window.devicePixelRatio;
          return {
            width: Math.round((box.current?.clientWidth ?? 0) * ratio),
            height: Math.round((box.current?.clientHeight ?? 0) * ratio),
          };
        },
        show: (pixels, width, height) => showPixels(canvas.current, pixels, width, height),
        setState,
      }),
  );
  const key = projectKey(project);
  const { path } = project;
  // Avant l'affichage : jamais l'image du projet précédent sous le nouveau nom.
  useLayoutEffect(() => {
    void painter.choose({ key, path });
  }, [painter, key, path]);
  useEffect(() => () => void painter.choose(null), [painter]);

  const watchSize = useCallback(
    (element: HTMLDivElement | null) => {
      box.current = element;
      if (!element) return undefined;
      const observer = new ResizeObserver(() => void painter.paint());
      observer.observe(element);
      return () => {
        observer.disconnect();
        box.current = null;
      };
    },
    [painter],
  );
  return { canvas, watchSize, state, embeddedUrl: useEmbeddedUrl(state.embedded), turn: useTurn(painter) };
}
