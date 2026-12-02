// Shaders de l'animation du maillage tétraédrique (viewportTetPreview.ts). Textes seuls, sans Babylon : testés.
// Babylon traduit ces shaders en GLSL ES 3.00 sous WebGL2 : aucun identifiant ne doit être un mot réservé de cette
// version (`centroid`, `sample`, `patch`, `smooth`, `flat`…) — sinon le shader ne compile pas et rien ne s'affiche.
//
// Chorégraphie (demande de l'utilisateur, 2026-12-01), en secondes depuis l'apparition du maillage :
//   0 → 6   assemblage : les tétraèdres partent de l'éclaté (couleurs variées) et rejoignent leur place, un à un ;
//   6 → 8   unification : tous prennent la même couleur, leurs arêtes se tracent ;
//   8 → 20  coupe le long de X : un à un, des X croissants vers les X décroissants, chacun s'efface sur place (fondu) ;
//   20 → 32 retour le long de Z (hauteur, Y de la scène) : un à un, de bas en haut, chacun réapparaît sur place (fondu) ;
//   ensuite la coupe et le retour (8 → 32) recommencent jusqu'à la fin du tranchage.
// L'effacement est un tramage fixe à l'écran (pas de transparence triée, pas de scintillement).

export const TET_PREVIEW_VERTEX = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec3 tetCenter;
attribute vec3 tetBary;
attribute float tetSeed;
uniform mat4 worldViewProjection;
uniform float time;
uniform vec3 center;
uniform vec3 boxMin;
uniform vec3 boxSize;
varying vec3 vNormal;
varying vec3 vBary;
varying vec3 vColor;
varying float vEdge;
varying float vShown;

float ease01(float x) { x = clamp(x, 0.0, 1.0); return x * x * (3.0 - 2.0 * x); }
vec3 hueColor(float h) { return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }

void main(void) {
  float t = time < 32.0 ? time : 8.0 + mod(time - 8.0, 24.0);
  float exploded = 1.0 - ease01((t - tetSeed * 3.5) / 2.5);
  float unified = ease01((t - 6.0) / 2.0);
  vec3 rel = clamp((tetCenter - boxMin) / max(boxSize, vec3(0.001)), 0.0, 1.0);
  float orderX = (1.0 - rel.x) * 0.9 + tetSeed * 0.1;
  float orderZ = rel.y * 0.9 + tetSeed * 0.1;
  float gone = ease01((t - 8.0 - orderX * 10.8) / 1.2);
  float back = ease01((t - 20.0 - orderZ * 10.8) / 1.2);
  bool cutting = t < 20.0;
  vec3 outward = tetCenter - center;
  vec3 moved = tetCenter + outward * 0.6 * exploded + (position - tetCenter) * (1.0 - 0.5 * exploded);
  vNormal = normal;
  vBary = tetBary;
  vColor = mix(0.45 + 0.55 * hueColor(tetSeed), vec3(0.74, 0.77, 0.82), unified);
  vEdge = unified;
  vShown = cutting ? 1.0 - gone : back;
  gl_Position = worldViewProjection * vec4(moved, 1.0);
}
`;

export const TET_PREVIEW_FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
varying vec3 vNormal;
varying vec3 vBary;
varying vec3 vColor;
varying float vEdge;
varying float vShown;

float screenHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(void) {
  if (vShown <= 0.001 || screenHash(floor(gl_FragCoord.xy)) > vShown) discard;
  vec3 light = normalize(vec3(0.45, 1.0, 0.3));
  float diffuse = 0.35 + 0.65 * abs(dot(normalize(vNormal), light));
  vec3 width = fwidth(vBary) * 1.2;
  vec3 inside = smoothstep(vec3(0.0), width, vBary);
  float edge = 1.0 - min(min(inside.x, inside.y), inside.z);
  vec3 color = mix(vColor * diffuse, vec3(0.13, 0.15, 0.19), edge * vEdge);
  gl_FragColor = vec4(color, 1.0);
}
`;

/** Attributs des sommets, dans l'ordre déclaré au ShaderMaterial. */
export const TET_PREVIEW_ATTRIBUTES = ['position', 'normal', 'tetCenter', 'tetBary', 'tetSeed'];

/** Uniformes du ShaderMaterial. */
export const TET_PREVIEW_UNIFORMS = ['worldViewProjection', 'time', 'center', 'boxMin', 'boxSize'];
