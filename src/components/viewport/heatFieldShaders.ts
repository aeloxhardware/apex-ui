// Shader de surface de l'étape « field » (viewportHeatField.ts). Textes seuls, sans Babylon : testés (aucun mot réservé
// de GLSL ES 3.00 comme identifiant, voir tetPreviewShaders.ts).
//
// Aucune flèche en volume (demande de l'utilisateur, 2026-12-02) : le modèle lui-même porte un shader qui dessine, sur
// sa surface, des flèches qui coulent dans le sens de la diffusion de la chaleur. Chacune est ancrée à un point de la
// surface et suit le gradient du champ en ce point (utils/heatArrows.ts, attributs `anchorA/B` et `flowA/B`, constants
// sur chaque triangle : les deux flèches les plus proches). La chaleur part du point de départ (ondes sur la surface autour de `heatStart`) et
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
attribute vec3 anchorA;
attribute vec3 flowA;
attribute vec3 anchorB;
attribute vec3 flowB;
uniform mat4 worldViewProjection;
varying vec3 vPos;
varying vec3 vNormal;
varying vec3 vAnchorA;
varying vec3 vFlowA;
varying vec3 vAnchorB;
varying vec3 vFlowB;
varying float vOrder;
void main(void) {
  vPos = position;
  vNormal = normal;
  vAnchorA = anchorA;
  vFlowA = flowA;
  vAnchorB = anchorB;
  vFlowB = flowB;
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
varying vec3 vAnchorA;
varying vec3 vFlowA;
varying vec3 vAnchorB;
varying vec3 vFlowB;
varying float vOrder;

vec3 orderColor(float x) {
  float span = clamp(x, 0.0, 1.0) * 3.0;
  if (span < 1.0) return mix(${ORDER_STOPS[0]}, ${ORDER_STOPS[1]}, span);
  if (span < 2.0) return mix(${ORDER_STOPS[1]}, ${ORDER_STOPS[2]}, span - 1.0);
  return mix(${ORDER_STOPS[2]}, ${ORDER_STOPS[3]}, span - 2.0);
}

// Flèche centrée en 0 (x le long de la diffusion, y en travers) : tige puis pointe, contour net à l'écran.
float arrowMask(vec2 q) {
  float shaft = max(abs(q.y) - 0.045, max(-0.32 - q.x, q.x - 0.1));
  float head = max(q.x - 0.3, max(abs(q.y) * 1.25 + (q.x - 0.3), -0.04 - q.x));
  float shape = min(shaft, head);
  float aa = max(fwidth(shape), 1e-4);
  return 1.0 - smoothstep(-aa, aa, shape);
}

// Flèche ancrée en un point : direction du champ en ce point, posée sur la surface. Elle avance un peu autour de son
// ancrage, apparaît puis s'efface ; là où la chaleur traverse la surface (dessus plats), aucune flèche.
float anchoredArrow(vec3 anchor, vec3 flow, vec3 n) {
  vec3 g = flow - n * dot(flow, n);
  float along = length(g);
  vec3 t = g / max(along, 1e-3);
  vec3 d = vPos - anchor;
  // Décalage doux (pas un hachage) : l'ancrage interpolé varie d'un arrondi d'un pixel à l'autre.
  float phase = fract(time * 0.45 + dot(anchor, vec3(1.7, 2.9, 2.3)) / arrowCell);
  vec2 q = vec2(dot(d, t), dot(d, cross(n, t))) / arrowCell - vec2((phase - 0.5) * 0.3, 0.0);
  float fade = smoothstep(0.0, 0.2, phase) * (1.0 - smoothstep(0.8, 1.0, phase));
  return arrowMask(q) * smoothstep(0.15, 0.45, along) * fade;
}

void main(void) {
  vec3 n = normalize(vNormal);
  vec3 light = normalize(vec3(0.45, 1.0, 0.3));
  float diffuse = 0.4 + 0.6 * abs(dot(n, light));
  vec3 base = vec3(0.62, 0.65, 0.7) * diffuse;

  float front = time / ${HEAT_GROW_S.toFixed(1)};
  float reached = 1.0 - smoothstep(front - 0.02, front, vOrder);
  float rim = (1.0 - smoothstep(0.0, 0.035, abs(vOrder - front))) * step(front, 1.04);

  float arrow = max(anchoredArrow(vAnchorA, vFlowA, n), anchoredArrow(vAnchorB, vFlowB, n)) * reached;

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

export const HEAT_FIELD_ATTRIBUTES = ['position', 'normal', 'heatOrder', 'anchorA', 'flowA', 'anchorB', 'flowB'];
export const HEAT_FIELD_UNIFORMS = ['worldViewProjection', 'time', 'heatStart', 'arrowCell'];
