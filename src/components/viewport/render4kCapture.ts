// Rendu 4K d'une zone du viewport : la scène est redessinée hors écran (cible de rendu 3840 × 2160) avec une
// projection recadrée sur la zone, donc sans agrandir une image déjà rasterisée : le détail est réel.
import * as BABYLON from 'babylonjs';
import { opaqueBackground } from './render4kUi';
import { RENDER_4K, cropProjection, renderFileName } from '@/utils/renderFrame4k';

/** Zone du canevas en fractions 0…1 (origine en haut à gauche). */
export interface CaptureRegion {
  left: number;
  top: number;
  width: number;
  height: number;
}

const MSAA_SAMPLES = 4;

/**
 * Fond réellement vu derrière le viewport. La scène est effacée en transparent (le fond est celui de la page), donc sans
 * cette couleur le rendu serait un PNG transparent : la grille, claire, apparaîtrait blanche sur blanc.
 */
function viewportBackground(canvas: HTMLCanvasElement | null): BABYLON.Color4 {
  const [r, g, b] = opaqueBackground(canvas)?.rgb ?? [0x33, 0x37, 0x3f];
  return new BABYLON.Color4(r / 255, g / 255, b / 255, 1);
}

/** Rend `region` en 4K et renvoie l'image PNG (URL de données). La caméra et le moteur sont rendus tels qu'ils étaient. */
export async function renderRegion4k(engine: BABYLON.AbstractEngine, camera: BABYLON.Camera, region: CaptureRegion): Promise<string> {
  // Le rapport de l'image « normale » (celui du canevas) sert de référence au recadrage : on le fige pendant le rendu,
  // sinon la cible 16:9 en imposerait un autre et la zone serait déformée.
  const canvasAspect = engine.getAspectRatio(camera);
  const baseProjection = camera.getProjectionMatrix.bind(camera);
  const baseAspect = engine.getAspectRatio;
  engine.getAspectRatio = () => canvasAspect;
  const scene = camera.getScene();
  const baseClear = scene.clearColor;
  scene.clearColor = viewportBackground(engine.getRenderingCanvas());
  camera.getProjectionMatrix = (force?: boolean) =>
    BABYLON.Matrix.FromArray(Array.from(cropProjection(baseProjection(force ?? true).m, region)));
  try {
    return await BABYLON.Tools.CreateScreenshotUsingRenderTargetAsync(
      engine,
      camera,
      { width: RENDER_4K.width, height: RENDER_4K.height },
      'image/png',
      MSAA_SAMPLES,
      true,
    );
  } finally {
    scene.clearColor = baseClear;
    camera.getProjectionMatrix = baseProjection;
    engine.getAspectRatio = baseAspect;
    camera.getProjectionMatrix(true);
  }
}

/** Réencode une image (URL de données) en WebP, qualité maximale ; renvoie l'URL de données. */
async function toWebp(dataUrl: string): Promise<string> {
  const image = new Image();
  image.src = dataUrl;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext('2d')?.drawImage(image, 0, 0);
  const webp = canvas.toDataURL('image/webp', 1);
  if (!webp.startsWith('data:image/webp')) throw new Error("L'encodage WebP n'est pas disponible.");
  return webp;
}

const base64Of = (dataUrl: string): string => dataUrl.slice(dataUrl.indexOf(',') + 1);

function download(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

/**
 * Enregistre l'image sous un nom daté. Dans l'application de bureau, l'explorateur de fichiers propose PNG ou WebP
 * (le format suit l'extension choisie) ; sans pont de bureau (navigateur, ou application lancée avant l'ajout du pont), téléchargement en PNG.
 */
export async function saveRender(dataUrl: string): Promise<void> {
  const now = new Date();
  const bridge = window.apexDesktop;
  if (!bridge?.saveImage) {
    download(dataUrl, renderFileName(now, 'png'));
    return;
  }
  const webp = await toWebp(dataUrl);
  await bridge.saveImage({ name: renderFileName(now, 'png'), png: base64Of(dataUrl), webp: base64Of(webp) });
}
