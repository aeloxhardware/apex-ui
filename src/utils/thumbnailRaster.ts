// Rastérisation logicielle des miniatures de projet : un tampon de profondeur, des triangles pleins, sans WebGL.
// Plus rapide et plus net que le tracé de chemins du canvas 2D (pas de tri, pas de contour par triangle, aucun trou
// quand le modèle compte plus de triangles que le budget : chaque pixel garde le plus proche).

/** Triangle déjà projeté dans l'image. */
export interface FlatTriangle {
  /** x1 y1 x2 y2 x3 y3, en pixels. */
  points: [number, number, number, number, number, number];
  /** 0 (sombre) … 1 (clair). */
  shade: number;
  /** Profondeur de chaque sommet (vers le fond), pour le tampon de profondeur. */
  z: [number, number, number];
}

/** Tolérance (en coordonnées barycentriques) qui referme les fines fissures entre triangles voisins. */
const EDGE_EPSILON = 0.002;

/** Couleur d'une face d'ombrage 0…1 (gris bleuté de la charte des miniatures). */
const shadeRgb = (shade: number): [number, number, number] => {
  const c = Math.round(70 + 150 * shade);
  return [c, Math.min(255, Math.round(c * 1.04)), Math.min(255, Math.round(c * 1.12))];
};

export interface Target {
  pixels: Uint8ClampedArray;
  depth: Float32Array;
  width: number;
  height: number;
}

/** Remplit un triangle dans la cible (tampon de profondeur : le plus proche l'emporte). */
export function fillTriangle(t: FlatTriangle, target: Target) {
  const [x0, y0, x1, y1, x2, y2] = t.points;
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  if (Math.abs(area) < 1e-9) return;
  const { pixels, depth, width, height } = target;
  const [r, g, b] = shadeRgb(t.shade);
  const xMin = Math.max(0, Math.floor(Math.min(x0, x1, x2)));
  const xMax = Math.min(width - 1, Math.ceil(Math.max(x0, x1, x2)));
  const yMin = Math.max(0, Math.floor(Math.min(y0, y1, y2)));
  const yMax = Math.min(height - 1, Math.ceil(Math.max(y0, y1, y2)));
  for (let y = yMin; y <= yMax; y++) {
    for (let x = xMin; x <= xMax; x++) {
      const sx = x + 0.5;
      const sy = y + 0.5;
      const w0 = ((x1 - sx) * (y2 - sy) - (x2 - sx) * (y1 - sy)) / area;
      const w1 = ((x2 - sx) * (y0 - sy) - (x0 - sx) * (y2 - sy)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < -EDGE_EPSILON || w1 < -EDGE_EPSILON || w2 < -EDGE_EPSILON) continue;
      const z = w0 * t.z[0] + w1 * t.z[1] + w2 * t.z[2];
      const i = y * width + x;
      if (z >= (depth[i] ?? Infinity)) continue;
      depth[i] = z;
      const o = i * 4;
      pixels[o] = r;
      pixels[o + 1] = g;
      pixels[o + 2] = b;
      pixels[o + 3] = 255;
    }
  }
}

/** Cible vide (fond transparent, profondeur infinie) de `width × height` pixels. */
export function createRaster(width: number, height: number): Target {
  return {
    pixels: new Uint8ClampedArray(width * height * 4),
    depth: new Float32Array(width * height).fill(Infinity),
    width,
    height,
  };
}

/** Pixels RGBA (`width × height`, fond transparent) des triangles, le plus proche l'emportant à chaque pixel. */
export function rasterTriangles(triangles: FlatTriangle[], width: number, height: number): Uint8ClampedArray {
  const target = createRaster(width, height);
  for (const t of triangles) fillTriangle(t, target);
  return target.pixels;
}
