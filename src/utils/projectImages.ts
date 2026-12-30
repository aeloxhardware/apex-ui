// Images des projets, demandées à un worker ; s'il ne démarre pas ou tombe, le même calcul se fait dans la fenêtre.
import ProjectImagesWorker from '@/workers/projectImages.worker?worker&inline';
import { createProjectRenderer, type DrawRequest, type LoadRequest, type LoadResult, type ProjectRenderer } from './projectRenderer';
import { DEFAULT_ORBIT } from './threeMfThumbnail';

export interface ProjectImages {
  load(key: string, bytes: Uint8Array): Promise<LoadResult>;
  /** `null` : le projet n'est plus en mémoire, il faut le relire. */
  draw(request: Omit<DrawRequest, 'kind'>): Promise<Uint8ClampedArray | null>;
}

interface Pending {
  resolve: (result: unknown) => void;
  reject: (error: Error) => void;
}

/** Une question, une réponse : chaque message porte le numéro de sa demande. */
function askWorker(onFailure: () => void) {
  const worker = new ProjectImagesWorker();
  const pending = new Map<number, Pending>();
  let next = 1;
  worker.onmessage = (e: MessageEvent<{ id: number; result?: unknown; error?: string }>) => {
    const entry = pending.get(e.data.id);
    pending.delete(e.data.id);
    if (e.data.error === undefined) entry?.resolve(e.data.result);
    else entry?.reject(new Error(e.data.error));
  };
  worker.onerror = () => {
    onFailure();
    for (const { reject } of pending.values()) reject(new Error('Le worker des images a échoué.'));
    pending.clear();
    worker.terminate();
  };
  return <T>(request: LoadRequest | DrawRequest) =>
    new Promise<T>((resolve, reject) => {
      const id = next++;
      pending.set(id, { resolve: resolve as Pending['resolve'], reject });
      worker.postMessage({ id, request });
    });
}

type Ask = ReturnType<typeof askWorker>;

/** Un fil d'images : son propre worker, démarré à la première demande. */
export function createProjectImages(): ProjectImages {
  let ask: Ask | null | undefined;
  let local: ProjectRenderer | null = null;
  const inWindow = () => (local ??= createProjectRenderer());
  const start = (): Ask | null => {
    try {
      return askWorker(() => (ask = null));
    } catch {
      return null;
    }
  };
  /** Pose la demande au worker ; en cas de panne, la refait ici. */
  const run = async <T>(request: LoadRequest | DrawRequest, fallback: () => T | Promise<T>): Promise<T> => {
    if (ask === undefined) ask = start();
    if (!ask) return fallback();
    return ask<T>(request).catch(fallback);
  };
  return {
    load(key, bytes) {
      const request: LoadRequest = { kind: 'load', key, bytes };
      return run(request, () => inWindow().load(request));
    },
    draw(options) {
      const request: DrawRequest = { kind: 'draw', ...options };
      return run(request, () => inWindow().draw(request));
    },
  };
}

/** Miniatures : environ le double de leur taille d'affichage, réduites en douceur par le navigateur. */
const THUMB_WIDTH = 360;
const THUMB_HEIGHT = 240;

function pngOf(pixels: Uint8ClampedArray, width: number, height: number): string | null {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return paintPixels(canvas, pixels) ? canvas.toDataURL('image/png') : null;
}

/** Affiche des pixels RGBA (`canvas.width × canvas.height`) sur le canvas ; faux si le contexte 2D manque. */
export function paintPixels(canvas: HTMLCanvasElement, pixels: Uint8ClampedArray): boolean {
  const context = canvas.getContext('2d');
  if (!context) return false;
  context.putImageData(new ImageData(new Uint8ClampedArray(pixels), canvas.width, canvas.height), 0, 0);
  return true;
}

export const pngUrl = (bytes: Uint8Array) => URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'image/png' }));

/** Les miniatures ont leur propre fil : le projet affiché en grand ne les attend pas. */
const thumbnails = createProjectImages();

/** Miniature d'un projet (URL d'image), sous la vue par défaut ; `null` si le fichier ne donne rien. Aucune exception. */
export async function projectThumbnail(key: string, bytes: Uint8Array): Promise<string | null> {
  try {
    const { status, embedded } = await thumbnails.load(key, bytes);
    if (status !== 'model') return embedded && pngUrl(embedded);
    const pixels = await thumbnails.draw({ key, width: THUMB_WIDTH, height: THUMB_HEIGHT, orbit: DEFAULT_ORBIT, smooth: true });
    return pixels && pngOf(pixels, THUMB_WIDTH, THUMB_HEIGHT);
  } catch {
    return null;
  }
}
