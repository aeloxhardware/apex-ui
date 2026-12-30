// Image de la fenêtre en points bruts, pour l'aspiration qui précède l'explosion d'une bobine (ADR 0013). Bien plus vif qu'un PNG
// (1 ms contre 50 à 120, qui figeraient l'application). Elle ne va qu'à la page capturée et n'est écrite nulle part.
const POINT = 4;

const clamp = (v, max) => Math.min(max, Math.max(0, Math.round(v)));

/** Zone `box` ({ left, top, width, height }, en points de l'écran) d'une image bleu-vert-rouge-opacité ; tout si elle est absente. */
function cropPixels(bitmap, size, box) {
  if (!box) return { left: 0, top: 0, ...size, pixels: bitmap };
  const [left, top] = [clamp(box.left, size.width), clamp(box.top, size.height)];
  const width = clamp(box.left + box.width, size.width) - left;
  const height = clamp(box.top + box.height, size.height) - top;
  const pixels = Buffer.allocUnsafe(width * height * POINT);
  for (let y = 0; y < height; y++) {
    const from = ((top + y) * size.width + left) * POINT;
    bitmap.copy(pixels, y * width * POINT, from, from + width * POINT);
  }
  return { left, top, width, height, pixels };
}

const isBox = (box) => [box.left, box.top, box.width, box.height].every(Number.isFinite) && box.width >= 1 && box.height >= 1;

async function captureUiPixels(contents, box) {
  if (box && !isBox(box)) throw new Error('Zone de capture invalide.');
  const image = await contents.capturePage();
  const bitmap = image.toBitmap();
  const size = image.getSize(); // en points de l'écran, à toute densité
  if (size.width * size.height * POINT !== bitmap.length) throw new Error('Image de la fenêtre illisible.');
  return cropPixels(bitmap, size, box);
}

module.exports = { captureUiPixels, cropPixels };
