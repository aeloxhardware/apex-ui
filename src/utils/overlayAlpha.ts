const at = (pixels: Uint8ClampedArray, i: number): number => pixels[i] ?? 0;

/**
 * Calque d'interface isolé de son fond : la même zone est capturée sur fond noir puis sur fond blanc ; pour un pixel de
 * couleur `c` et d'opacité `a`, on lit `c·a` sur noir et `c·a + 255·(1 − a)` sur blanc, d'où `a` et `c`.
 * Les deux tableaux sont de l'RGBA 8 bits de même taille ; le résultat l'est aussi (non prémultiplié).
 */
export function extractOverlay(onBlack: Uint8ClampedArray, onWhite: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(onBlack.length);
  for (let i = 0; i + 3 < onBlack.length; i += 4) {
    const gap =
      (at(onWhite, i) - at(onBlack, i) + (at(onWhite, i + 1) - at(onBlack, i + 1)) + (at(onWhite, i + 2) - at(onBlack, i + 2))) / 3;
    const alpha = Math.min(1, Math.max(0, 1 - gap / 255));
    if (alpha < 0.004) continue;
    out[i] = at(onBlack, i) / alpha;
    out[i + 1] = at(onBlack, i + 1) / alpha;
    out[i + 2] = at(onBlack, i + 2) / alpha;
    out[i + 3] = alpha * 255;
  }
  return out;
}
