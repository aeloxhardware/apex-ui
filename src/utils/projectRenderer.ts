// Garde les maillages des derniers projets lus et en dessine les images. Tourne dans un worker (projectImages.worker.ts) ;
// à défaut de worker, dans la fenêtre.
import { drawModel, embeddedImage, renderModel, type Orbit, type RenderModel } from './threeMfThumbnail';
import { readThreeMf, type ThreeMfMesh } from './threeMfRead';

export interface LoadRequest {
  kind: 'load';
  key: string;
  bytes: Uint8Array;
}

export interface DrawRequest {
  kind: 'draw';
  key: string;
  width: number;
  height: number;
  orbit: Orbit;
  /** Bords lissés (image au repos) ; sans lissage pendant qu'on tourne le modèle. */
  smooth: boolean;
}

/** `empty` : projet lisible, mais sans modèle. */
export type LoadStatus = 'model' | 'empty' | 'unreadable';

export interface LoadResult {
  status: LoadStatus;
  /** Sans modèle : l'image PNG que le fichier porte, s'il en porte une. */
  embedded: Uint8Array | null;
}

export interface ProjectRenderer {
  load(request: LoadRequest): Promise<LoadResult>;
  /** `null` : le projet n'est plus en mémoire, il faut le relire. */
  draw(request: DrawRequest): Uint8ClampedArray | null;
}

/** Projets gardés en mémoire : celui qu'on regarde et le précédent. */
const KEPT = 2;

async function read(bytes: Uint8Array): Promise<ThreeMfMesh[] | null> {
  return readThreeMf(bytes).catch(() => null);
}

export function createProjectRenderer(): ProjectRenderer {
  const models = new Map<string, RenderModel>();
  /** Range le modèle en dernier : le plus ancien cède sa place. */
  const keep = (key: string, model: RenderModel) => {
    models.delete(key);
    models.set(key, model);
    for (const old of [...models.keys()].slice(0, -KEPT)) models.delete(old);
  };
  return {
    async load({ key, bytes }) {
      const meshes = await read(bytes);
      const model = meshes && renderModel(meshes);
      if (model) {
        keep(key, model);
        return { status: 'model', embedded: null };
      }
      const embedded = await embeddedImage(bytes).catch(() => null);
      return { status: meshes ? 'empty' : 'unreadable', embedded };
    },
    draw({ key, width, height, orbit, smooth }) {
      const model = models.get(key);
      if (!model) return null;
      keep(key, model);
      return drawModel(model, width, height, orbit, smooth);
    },
  };
}
