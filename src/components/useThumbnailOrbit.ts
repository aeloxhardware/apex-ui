import { useCallback, useEffect, useRef, useState } from 'react';
import { readThreeMf, type ThreeMfMesh } from '@/utils/threeMfRead';
import { CLICK_SLOP, orbitAfterDrag } from '@/utils/thumbnailOrbit';
import { DEFAULT_ORBIT, ORBIT_HEIGHT, ORBIT_MARGIN, ORBIT_WIDTH, paintPixels, rasterMeshes, type Orbit } from '@/utils/threeMfThumbnail';

interface Gesture {
  x: number;
  y: number;
  moved: boolean;
}

/** Avancement de la préparation (lecture du fichier, analyse du maillage), de 0 à 1 ; null = rien à montrer. */
type Progress = number | null;

/** Maillages déjà lus (par fichier) : revenir à l'Accueil ne relit rien. */
const meshCache = new Map<string, ThreeMfMesh[]>();
const loadingCache = new Map<string, Promise<void>>();
/** Abonnés à l'avancement d'un fichier : la carte qui s'affiche en cours de lecture reprend la barre là où elle en est. */
const progressListeners = new Map<string, Set<(value: Progress) => void>>();
const lastProgress = new Map<string, number>();
const notify = (path: string, value: Progress) => {
  if (value === null) lastProgress.delete(path);
  else lastProgress.set(path, value);
  progressListeners.get(path)?.forEach((listener) => listener(value));
};
/** Laisse le navigateur peindre la barre avant un traitement long qui occupe le fil principal. */
const paintFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
/** Préchargement : une carte à la fois, pendant les temps morts, pour ne pas figer l'interface. */
let preloadChain: Promise<void> = Promise.resolve();
const whenIdle = () =>
  new Promise<void>((resolve) =>
    window.requestIdleCallback ? window.requestIdleCallback(() => resolve(), { timeout: 2000 }) : setTimeout(resolve, 300),
  );

async function readMeshes(path: string) {
  notify(path, 0.1);
  await paintFrame();
  const bytes = await window.apexDesktop?.readProject?.(path);
  notify(path, 0.45);
  await paintFrame();
  if (bytes) meshCache.set(path, await readThreeMf(bytes));
  notify(path, 1);
  setTimeout(() => notify(path, null), 400);
}

/**
 * Miniature de projet qu'on fait tourner au bouton gauche. Le maillage est PRÉCHARGÉ dès que la carte s'affiche (au
 * fil des temps morts, une carte après l'autre ; plus vite si le pointeur y entre) ; la barre de progression en bas de
 * la fenêtre en montre l'avancement, puis disparaît : une fois le rendu prêt, elle ne s'affiche plus.
 * Le dessin est un rendu logiciel à tampon de profondeur de tous les triangles. Un glissement de plus de CLICK_SLOP
 * pixels n'est pas un clic : `consumeDrag()` le dit au bouton parent pour qu'il n'ouvre pas le projet.
 */
export function useThumbnailOrbit(path: string) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbit = useRef<Orbit>(DEFAULT_ORBIT);
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef(0);
  const [live, setLive] = useState(false);
  const [progress, setProgress] = useState<Progress>(null);

  const load = useCallback((): Promise<void> => {
    const known = loadingCache.get(path);
    if (known) return known;
    const job = readMeshes(path).catch(() => notify(path, null));
    loadingCache.set(path, job);
    return job;
  }, [path]);

  useEffect(() => {
    const listeners = progressListeners.get(path) ?? new Set();
    progressListeners.set(path, listeners);
    listeners.add(setProgress);
    setProgress(lastProgress.get(path) ?? null);
    let alive = true;
    /** Le maillage lu, la miniature enregistrée (autre point de vue, souvent mal cadrée) cède la place au rendu vivant. */
    const showLive = () => {
      if (alive && meshCache.has(path)) setLive(true);
    };
    if (meshCache.has(path)) showLive();
    else preloadChain = preloadChain.then(whenIdle).then(() => load()).then(showLive);
    return () => {
      alive = false;
      listeners.delete(setProgress);
      cancelAnimationFrame(frame.current);
    };
  }, [path, load]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const meshes = meshCache.get(path);
    if (canvas && meshes) paintPixels(canvas, rasterMeshes(meshes, ORBIT_WIDTH, ORBIT_HEIGHT, ORBIT_MARGIN, orbit.current));
  }, [path]);

  // Dès que le canvas existe (rendu vivant activé), on y peint la vue par défaut.
  useEffect(() => {
    if (live) draw();
  }, [live, draw]);

  const redraw = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => void load().then(draw));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    gesture.current = { x: e.clientX, y: e.clientY, moved: false };
    void load();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || !(e.buttons & 1)) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (!g.moved && Math.hypot(dx, dy) < CLICK_SLOP) return;
    g.moved = true;
    g.x = e.clientX;
    g.y = e.clientY;
    orbit.current = orbitAfterDrag(orbit.current, dx, dy);
    setLive(true);
    redraw();
  };

  /** Vrai (une seule fois) si le geste qui vient de finir était un glissement : le clic qui suit est à ignorer. */
  const consumeDrag = () => {
    const moved = gesture.current?.moved ?? false;
    gesture.current = null;
    return moved;
  };

  return { canvasRef, live, progress, consumeDrag, handlers: { onPointerEnter: () => void load(), onPointerDown, onPointerMove } };
}
