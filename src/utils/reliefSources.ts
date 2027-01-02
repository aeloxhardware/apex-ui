// D'où viennent les dessins à mettre en relief : texte écrit avec une police du système, fichier SVG, image. Tout passe par les pixels d'un
// canevas ; le tracé et les volumes sont dans reliefShape.ts.
import { contourShape, type Grid, type ReliefShape } from './reliefShape';

/** Définition (pixels) du côté le plus long d'un dessin à contours, et d'une image en niveaux de gris. */
const CONTOUR_PX = 1024;
const HEIGHT_PX = 128;
const LETTER_PX = 160;
const MAX_TEXT_PX = 4096;

export interface TextStyle {
  font: string;
  bold: boolean;
}

function newCanvas(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(2, Math.ceil(width));
  canvas.height = Math.max(2, Math.ceil(height));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Dessin impossible : canevas indisponible.');
  return context;
}

/** Une valeur de 0 à 1 par pixel. `value` reçoit l'opacité et la clarté du pixel. */
function readGrid(context: CanvasRenderingContext2D, value: (alpha: number, light: number) => number): Grid {
  const { width: cols, height: rows } = context.canvas;
  const { data } = context.getImageData(0, 0, cols, rows);
  const values = new Float32Array(cols * rows);
  for (let i = 0; i < values.length; i++) {
    const [r = 0, g = 0, b = 0, a = 0] = data.subarray(4 * i, 4 * i + 4);
    values[i] = value(a / 255, (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);
  }
  return { cols, rows, values };
}

/** Texte d'une ligne, `height` mm de haut du bas au sommet du dessin. */
export function textRelief(text: string, { font, bold }: TextStyle, height: number): ReliefShape | null {
  if (!text.trim()) return null;
  const style = (px: number) => `${bold ? 'bold ' : ''}${px}px ${font}`;
  const probe = newCanvas(2, 2);
  probe.font = style(LETTER_PX);
  const size = LETTER_PX * Math.min(1, MAX_TEXT_PX / (probe.measureText(text).width + LETTER_PX));
  const context = newCanvas(probe.measureText(text).width * (size / LETTER_PX) + size, size * 2);
  context.font = style(size);
  context.textBaseline = 'middle';
  context.fillText(text, size / 2, size);
  return contourShape(
    readGrid(context, (alpha) => alpha),
    height,
  );
}

/** Dessine un fichier image, son côté le plus long à `longest` pixels. */
async function drawFile(file: File, longest: number): Promise<CanvasRenderingContext2D> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    // Un SVG sans dimensions n'annonce aucune taille : on le prend carré.
    const [width, height] = [image.naturalWidth || longest, image.naturalHeight || longest];
    const scale = longest / Math.max(width, height);
    const context = newCanvas(width * scale, height * scale);
    context.drawImage(image, 0, 0, context.canvas.width, context.canvas.height);
    return context;
  } catch {
    throw new Error(`« ${file.name} » n’est pas une image lisible.`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Dessin lu une fois ; rend sa forme à la hauteur demandée. */
export type ReliefSource = (height: number) => ReliefShape | null;

/** Parties dessinées d'un SVG. S'il couvre tout son cadre (fond plein), ce sont ses parties sombres. */
export async function svgRelief(file: File): Promise<ReliefSource> {
  const context = await drawFile(file, CONTOUR_PX);
  const drawn = readGrid(context, (alpha) => alpha);
  const grid = drawn.values.every((alpha) => alpha > 0.5) ? readGrid(context, (_, light) => 1 - light) : drawn;
  return (height) => contourShape(grid, height);
}

/** Image en niveaux de gris : le blanc est en haut, le noir et le transparent au ras de la face ; `inverted` : l'inverse, transparent à part. */
export async function imageRelief(file: File, inverted: boolean): Promise<ReliefSource> {
  const context = await drawFile(file, HEIGHT_PX);
  const { cols, rows, values } = readGrid(context, (alpha, light) => alpha * (inverted ? 1 - light : light));
  return (height) => ({ kind: 'heights', width: (height * cols) / rows, height, cols, rows, levels: values });
}
