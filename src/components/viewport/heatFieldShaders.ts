// Shader de surface de l'étape « field » (viewportHeatField.ts). Textes seuls, sans Babylon : testés (aucun mot réservé
// de GLSL ES 3.00 comme identifiant, voir tetPreviewShaders.ts).
//
// Aucune flèche en volume (demande de l'utilisateur, 2026-12-02) : le modèle lui-même porte un shader qui dessine, sur
// sa surface, des flèches qui coulent dans le sens de la diffusion de la chaleur (gradient du champ projeté sur la
// surface, attribut `heatGrad`). La chaleur part du point de départ (ondes sur la surface autour de `heatStart`) et
// gagne le modèle en HEAT_GROW_S secondes, dans l'ordre d'impression (attribut `heatOrder`, 0 à 1) ; la couleur suit cet
// ordre avec la rampe de la coloration « Ordonnancement » du G-code (gcodeColormap.ts). Pas encore atteint : gris.

/** Durée de la propagation, du départ à la dernière partie imprimée (secondes). */
const HEAT_GROW_S = 7;

/** Rampe de l'ordre d'impression : celle de la coloration « Ordonnancement » du G-code. */
const ORDER_STOPS = ['#1e2f97', '#00c2d1', '#ffd23f', '#ff3b30'].map((hex) => {
  const rgb = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(4));
  return `vec3(${rgb.join(', ')})`;
});

export const HEAT_FIELD_VERTEX = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute float heatOrder;
attribute vec3 heatGrad;
uniform mat4 worldViewProjection;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vGrad;
varying float vOrder;
void main(void) {
  vPos = position;
  vNormal = normal;
  vGrad = heatGrad;
  vOrder = heatOrder;
  gl_Position = worldViewProjection * vec4(position, 1.0);
}
`;

export const HEAT_FIELD_FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform float time;
uniform vec3 heatStart;
uniform float arrowCell;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vGrad;
varying float vOrder;

vec3 orderColor(float x) {
  float span = clamp(x, 0.0, 1.0) * 3.0;
  if (span < 1.0) return mix(${ORDER_STOPS[0]}, ${ORDER_STOPS[1]}, span);
  if (span < 2.0) return mix(${ORDER_STOPS[1]}, ${ORDER_STOPS[2]}, span - 1.0);
  return mix(${ORDER_STOPS[2]}, ${ORDER_STOPS[3]}, span - 2.0);
}

float rowHash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

// Flèche dans une cellule (u le long de la diffusion, v en travers, 0 à 1) : tige puis pointe, contour net à l'écran.
float arrowMask(vec2 cellUv) {
  vec2 q = cellUv - vec2(0.5);
  float shaft = max(abs(q.y) - 0.045, max(-0.32 - q.x, q.x - 0.1));
  float head = max(q.x - 0.3, max(abs(q.y) * 1.25 + (q.x - 0.3), -0.04 - q.x));
  float shape = min(shaft, head);
  float aa = max(fwidth(shape), 1e-4);
  return 1.0 - smoothstep(-aa, aa, shape);
}

void main(void) {
  vec3 n = normalize(vNormal);
  vec3 light = normalize(vec3(0.45, 1.0, 0.3));
  float diffuse = 0.4 + 0.6 * abs(dot(n, light));
  vec3 base = vec3(0.62, 0.65, 0.7) * diffuse;

  float front = time / ${HEAT_GROW_S.toFixed(1)};
  float reached = 1.0 - smoothstep(front - 0.02, front, vOrder);
  float rim = (1.0 - smoothstep(0.0, 0.035, abs(vOrder - front))) * step(front, 1.04);

  vec3 g = vGrad - n * dot(vGrad, n);
  float along = length(g);
  vec3 t = along > 1e-3 ? g / along : vec3(1.0, 0.0, 0.0);
  vec3 b = cross(n, t);
  vec2 uv = vec2(dot(vPos, t), dot(vPos, b)) / arrowCell;
  float row = floor(uv.y);
  uv.x += rowHash(row) - time * 0.9;
  float arrow = arrowMask(fract(uv)) * smoothstep(0.15, 0.45, along) * reached;

  vec3 heat = orderColor(vOrder) * diffuse;
  vec3 color = mix(base, heat, reached * 0.85);
  color = mix(color, vec3(1.0), arrow * 0.85);
  color = mix(color, vec3(1.0, 0.95, 0.8), rim * 0.8);

  float r = distance(vPos, heatStart) / arrowCell;
  float pulse = fract(time * 0.6);
  float wave = (1.0 - smoothstep(0.0, 0.18, abs(r - pulse * 6.0))) * (1.0 - pulse);
  float spot = 1.0 - smoothstep(0.35, 0.6, r);
  color = mix(color, vec3(1.0, 0.97, 0.85), max(spot, wave * 0.8));
  gl_FragColor = vec4(color, 1.0);
}
`;

export const HEAT_FIELD_ATTRIBUTES = ['position', 'normal', 'heatOrder', 'heatGrad'];
export const HEAT_FIELD_UNIFORMS = ['worldViewProjection', 'time', 'heatStart', 'arrowCell'];
