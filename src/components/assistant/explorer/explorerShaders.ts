import { BANDS } from '@/utils/explorer/engineAgony';
import { PART_COUNT } from '@/utils/explorer/engineTeardown';
import { NOZZLE_Y } from './explorerShape';

/** Shaders de l'Assistant en 3D. Projection : une simple perspective, l'observateur à `EYE` rayons devant la sphère. */
const VIEW = `
const float EYE = 6.0;
uniform float uScale;
vec4 project(vec3 p) {
  float w = EYE - p.z;
  return vec4(p.xy * uScale * EYE, (w - 2.0) / 8.0 * 2.0 * w - w, w);
}`;

/** Les couleurs de la sphère, en rond, et une petite bille mate pour chaque point : ombrée en douceur, sans aucun reflet. */
export const INK = `
uniform vec3 uColors[8];
uniform float uTime;
vec3 palette(vec3 p, float shift) {
  float turn = (atan(-p.y, p.x) + 0.7 * 3.14159 + 0.25 * sin(uTime * 0.5 + p.z * 2.0)) / 6.28318 * 8.0 - uTime * 0.38 + shift;
  float i = floor(turn);
  return mix(uColors[int(mod(i, 8.0))], uColors[int(mod(i + 1.0, 8.0))], smoothstep(0.0, 1.0, turn - i));
}
vec3 bead(vec3 tint, vec2 q, float r2) {
  vec3 n = vec3(q.x, -q.y, sqrt(1.0 - r2));
  float light = 0.55 + 0.6 * max(0.0, dot(n, normalize(vec3(-0.45, 0.7, 0.6))));
  return tint * min(1.0, light * 1.15);
}`;

/** La houle de la sphère : un point qui la quitte part de là où elle le porte. */
const SWELL = `
float swell(vec3 p) {
  return 1.0 + 0.035 * sin(3.0 * p.y + uTime * 1.6) + 0.02 * sin(4.0 * p.x - uTime * 1.1);
}`;

export const DOTS_VERTEX = `#version 300 es
precision highp float;
in vec3 aPoint;
uniform mat3 uSpin;
uniform mat3 uBody;
uniform float uTime;
uniform float uDot;
/** Regard : sa direction et son ouverture (0 fermé, 1 ouvert) ; distance au centre et diamètre du gros point. */
uniform vec4 uPupil;
uniform vec2 uPupilDot;
out vec3 vAt;
out float vPupil;
${VIEW}
${SWELL}
void main() {
  vPupil = dot(aPoint, aPoint) < 0.5 ? 1.0 : 0.0;
  if (vPupil > 0.5) {
    vAt = uPupil.xyz * uPupilDot.x;
    gl_Position = project(vAt);
    gl_PointSize = uPupilDot.y * uPupil.w * EYE / gl_Position.w;
    return;
  }
  vec3 p = uBody * (uSpin * aPoint * swell(aPoint));
  // Les points voisins du regard lui laissent la place.
  float room = mix(1.0, smoothstep(0.26, 0.5, distance(normalize(p), uPupil.xyz)), min(1.0, uPupil.w));
  vAt = p;
  gl_Position = project(p);
  gl_PointSize = uDot * EYE / gl_Position.w * (0.62 + 0.38 * smoothstep(-1.0, 1.0, p.z)) * room;
}`;

export const DOTS_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vAt;
in float vPupil;
uniform float uScan;
out vec4 color;
${INK}
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  vec3 lit = bead(mix(palette(vAt, 0.0), vec3(0.95, 0.98, 1.0), 0.8 * vPupil), q, r2);
  float front = smoothstep(-0.55, 0.75, vAt.z);
  float beam = uScan * exp(-pow((vAt.y - sin(uTime * 2.2)) * 5.0, 2.0));
  lit += (1.0 - vPupil) * beam * vec3(0.16, 0.42, 0.55);
  float edge = 1.0 - smoothstep(mix(0.7, 0.88, vPupil), 1.0, sqrt(r2));
  float alpha = edge * mix(0.12, 1.0, max(front, vPupil));
  color = vec4(lit * alpha, alpha);
}`;

/** Flamme : repère propre (`uPlace`) puis celui du corps. */
export const PART_VERTEX = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aNormal;
uniform mat3 uBody;
uniform mat3 uTurn;
uniform vec3 uPlace;
uniform vec3 uSize;
out vec3 vNormal;
out vec3 vLocal;
out vec3 vAt;
${VIEW}
void main() {
  vLocal = aPosition;
  vec3 p = uBody * (uPlace + uTurn * (aPosition * uSize));
  vAt = p;
  vNormal = uBody * (uTurn * normalize(aNormal / uSize));
  gl_Position = project(p);
}`;

/** Propulseurs et canon, en points eux aussi. `aKind` : 1 pour ce qui tourne de `uWheel` et luit (dernier cercle
 * d'un propulseur, noyau du canon), 2 pour le laiton.
 * `uEmerge` : sortie des propulseurs. Chaque point part du point de la sphère `aSource.xyz`, à son tour (`aSource.w`), avec la
 * taille et la couleur de celui-ci, et les quitte en route pour les siennes. 1 : en place (le canon y reste). */
export const PART_DOTS_VERTEX = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aNormal;
in float aKind;
in vec4 aSource;
uniform float uEmerge;
uniform float uDotFrom;
uniform mat3 uSpin;
uniform float uTime;
uniform mat3 uBody;
uniform mat3 uTurn;
uniform vec3 uPlace;
uniform vec3 uSize;
uniform float uWheel;
uniform float uDot;
uniform float uFlow;
/** Bandes d'anneaux, du sommet à la tuyère (ouverture, glissement, rotation) : un propulseur qui lâche. */
uniform vec3 uBands[${BANDS}];
out vec3 vAt;
out float vJolt;
out float vFront;
out float vWheel;
out float vShift;
out float vShade;
out float vBrass;
out float vBorn;
${VIEW}
${SWELL}
void main() {
  float wheel = aKind == 1.0 ? 1.0 : 0.0;
  // Chaque bande bouge d'un bloc, sans fondu avec sa voisine.
  float row = clamp(0.5 - 0.5 * aPosition.y / ${(-NOZZLE_Y).toFixed(2)}, 0.0, 0.999) * ${BANDS}.0;
  vec3 band = uBands[int(row)];
  vJolt = band.x;
  float a = uWheel * wheel + band.z;
  mat3 roll = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a));
  vec3 at = aPosition * vec3(1.0 + band.x, 1.0, 1.0 + band.x) + vec3(0.0, band.y, 0.0);
  vec3 p = uBody * (uPlace + uTurn * (roll * at * uSize));
  vec3 n = normalize(uBody * (uTurn * (roll * aNormal * sign(uSize + 1e-6))));
  float born = uEmerge >= 1.0 ? 1.0 : smoothstep(0.0, 1.0, (uEmerge - 0.45 * aSource.w) / 0.55);
  float left = 1.0;
  if (born < 1.0) {
    vec3 from = uBody * (uSpin * aSource.xyz * swell(aSource.xyz));
    // Une courbe qui s'écarte de la sphère avant de rejoindre sa place.
    p = mix(from, p, born) + normalize(from) * 0.3 * sin(3.14159 * born);
    left = uDotFrom * (0.62 + 0.38 * smoothstep(-1.0, 1.0, from.z));
  }
  vBorn = born;
  vAt = p;
  vFront = dot(n, normalize(vec3(0.0, 0.0, EYE) - p));
  // Un point sur trois du dernier cercle est plus vif : sa rotation se voit.
  vWheel = wheel * (mod(float(gl_VertexID), 3.0) < 0.5 ? 1.0 : 0.45);
  vBrass = aKind == 2.0 ? 1.0 : 0.0;
  vShade = 0.6 + 0.5 * max(0.0, dot(n, normalize(vec3(-0.35, 0.75, 0.55))));
  vShift = uFlow * aPosition.y;
  gl_Position = project(p);
  gl_PointSize = mix(left, uDot * (1.0 + 0.45 * vWheel), born) * EYE / gl_Position.w;
  // Pas encore parti : c'est le point de la sphère lui-même.
  if (born <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

/** Le réacteur démonté. `aPart` : sorte de point, pièce, et 1 pour l'intérieur, qui n'apparaît qu'à l'ouverture. */
export const JET_VERTEX = `#version 300 es
precision highp float;
in vec3 aPosition;
in vec3 aNormal;
in vec3 aPart;
uniform mat3 uBody;
uniform mat3 uTurn;
uniform vec3 uPlace;
uniform vec3 uSize;
uniform vec3 uParts[${PART_COUNT}];
uniform float uOpen;
uniform float uDot;
uniform float uFlow;
out vec3 vAt;
out float vJolt;
out float vFront;
out float vWheel;
out float vShift;
out float vShade;
out float vBrass;
out float vBorn;
${VIEW}
void main() {
  vec3 part = uParts[int(aPart.y)];
  float a = part.z;
  mat3 spin = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a));
  vec3 p = uBody * (uPlace + uTurn * ((spin * aPosition + vec3(part.y, part.x, 0.0)) * uSize));
  vec3 n = normalize(uBody * (uTurn * (spin * aNormal)));
  vAt = p;
  vBorn = 1.0;
  vJolt = 0.0;
  // Les ailettes et l'intérieur se voient des deux côtés.
  float facing = dot(n, normalize(vec3(0.0, 0.0, EYE) - p));
  vFront = mix(facing, max(facing, 0.45 * abs(facing) + 0.1), aPart.z);
  vWheel = aPart.x == 1.0 ? 0.9 : 0.0;
  vBrass = aPart.x == 2.0 ? 0.8 : 0.0;
  vShade = 0.6 + 0.5 * max(0.0, dot(n, normalize(vec3(-0.35, 0.75, 0.55))));
  vShift = uFlow * aPosition.y;
  gl_Position = project(p);
  // Fermé et petit, un point sur quatre suffit : les autres naissent en grossissant.
  float late = mod(float(gl_VertexID), 4.0) < 0.5 ? 1.0 : smoothstep(0.1, 0.8, uOpen);
  gl_PointSize = uDot * mix(late, smoothstep(0.35, 0.9, uOpen), aPart.z) * EYE / gl_Position.w;
  if (gl_PointSize < 0.4) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const PART_DOTS_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vAt;
in float vFront;
in float vWheel;
in float vShift;
uniform float uHeat;
in float vShade;
in float vBrass;
in float vBorn;
in float vJolt;
/** Peinture posée sur les couleurs de la sphère, et sa force. */
uniform vec4 uPaint;
uniform vec3 uGlow;
/** Part de l'ombrage des grandes faces. */
uniform float uShade;
out vec4 color;
${INK}
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  vec3 tint = mix(palette(vAt, vShift), uPaint.rgb, uPaint.a * vBorn);
  tint = mix(tint, vec3(0.86, 0.66, 0.34), 0.85 * vBrass) * mix(1.0, vShade, uShade);
  vec3 lit = bead(tint, q, r2);
  lit = mix(lit, uGlow, vBorn * vWheel * (0.35 + 0.65 * uHeat));
  // Il rougit en s'écartant.
  lit = mix(lit, vec3(1.0, 0.45, 0.12), 0.8 * smoothstep(0.08, 0.6, vJolt));
  float edge = 1.0 - smoothstep(0.65, 1.0, sqrt(r2));
  float alpha = edge * mix(0.07, 1.0, smoothstep(-0.1, 0.35, vFront));
  alpha = max(alpha, edge * vWheel * 0.55);
  // Au départ, l'opacité d'un point de la sphère.
  float orb = (1.0 - smoothstep(0.7, 1.0, sqrt(r2))) * mix(0.12, 1.0, smoothstep(-0.55, 0.75, vAt.z));
  alpha = mix(orb, alpha, vBorn);
  color = vec4(lit * alpha, alpha);
}`;

export const FLAME_FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vLocal;
in vec3 vAt;
uniform float uHeat;
out vec4 color;
void main() {
  float s = -vLocal.y;
  float facing = abs(dot(normalize(vNormal), normalize(vec3(0.0, 0.0, 6.0) - vAt)));
  float body = pow(1.0 - s, 1.6) * pow(facing, 1.4);
  vec3 tint = mix(vec3(0.9, 0.98, 1.0), vec3(0.18, 0.45, 1.0), smoothstep(0.0, 0.55, s + (1.0 - facing) * 0.6));
  tint = mix(tint, vec3(0.55, 0.28, 1.0), smoothstep(0.5, 1.0, s));
  float a = body * (0.35 + 0.65 * uHeat);
  color = vec4(tint * a, a * 0.25);
}`;
