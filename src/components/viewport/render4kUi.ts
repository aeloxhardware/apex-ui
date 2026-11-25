// Interface (HTML) ajoutée au rendu 4K : la scène 3D est rendue par le moteur, mais panneaux et boutons n'existent que
// dans la page. On les capture dans la fenêtre (résolution de l'écran), isolés de leur fond, puis on les superpose.
import { extractOverlay } from '@/utils/overlayAlpha';

export interface UiRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Premier ancêtre du canevas dont le fond est opaque : c'est lui qui donne sa couleur au viewport. */
export function opaqueBackground(canvas: HTMLCanvasElement | null): { element: HTMLElement; rgb: [number, number, number] } | null {
  for (let node: HTMLElement | null = canvas; node; node = node.parentElement) {
    const match = /^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/.exec(getComputedStyle(node).backgroundColor);
    if (match && (match[4] === undefined || Number(match[4]) === 1)) {
      return { element: node, rgb: [Number(match[1]), Number(match[2]), Number(match[3])] };
    }
  }
  return null;
}

const settle = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 120))));

async function decode(base64: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `data:image/png;base64,${base64}`;
  await image.decode();
  return image;
}

function pixels(image: HTMLImageElement): ImageData {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canevas 2D indisponible.');
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

/**
 * Capture l'interface seule (canevas 3D masqué, fond du viewport successivement noir puis blanc). Renvoie un calque
 * transparent à la résolution de l'écran, ou `null` hors application de bureau.
 */
export async function captureInterface(canvas: HTMLCanvasElement, rect: UiRect): Promise<HTMLCanvasElement | null> {
  const bridge = window.apexDesktop;
  const background = opaqueBackground(canvas);
  if (!bridge?.captureUi || !background) return null;
  const { element } = background;
  const savedBackground = element.style.backgroundColor;
  const savedVisibility = canvas.style.visibility;
  try {
    canvas.style.visibility = 'hidden';
    const shots: ImageData[] = [];
    for (const color of ['#000', '#fff']) {
      element.style.backgroundColor = color;
      await settle();
      shots.push(pixels(await decode(await bridge.captureUi(rect))));
    }
    const [black, white] = shots;
    if (!black || !white || black.width !== white.width || black.height !== white.height) return null;
    const out = document.createElement('canvas');
    out.width = black.width;
    out.height = black.height;
    const overlay = new ImageData(extractOverlay(black.data, white.data) as Uint8ClampedArray<ArrayBuffer>, black.width, black.height);
    out.getContext('2d')?.putImageData(overlay, 0, 0);
    return out;
  } finally {
    element.style.backgroundColor = savedBackground;
    canvas.style.visibility = savedVisibility;
  }
}

/** Dessine `overlay` (agrandi à la taille de la scène) sur l'image 4K `sceneUrl` ; renvoie le PNG (URL de données). */
export async function composeInterface(sceneUrl: string, overlay: HTMLCanvasElement): Promise<string> {
  const scene = new Image();
  scene.src = sceneUrl;
  await scene.decode();
  const out = document.createElement('canvas');
  out.width = scene.naturalWidth;
  out.height = scene.naturalHeight;
  const context = out.getContext('2d');
  if (!context) throw new Error('Canevas 2D indisponible.');
  context.drawImage(scene, 0, 0);
  context.imageSmoothingQuality = 'high';
  context.drawImage(overlay, 0, 0, out.width, out.height);
  return out.toDataURL('image/png');
}
