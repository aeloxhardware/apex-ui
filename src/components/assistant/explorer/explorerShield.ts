/** Dessine le bouclier de points de l'Assistant devenu humain (ADR 0022) : tout son mécanisme se déduit de son ouverture. */
import { LAYERS, PLATES, SHIELD_PX, shieldDots, TIMES, type ShieldState } from '@/utils/explorer/human/shield';
import { linkProgram, upload, type Gl } from './explorerProgram';
import { INK } from './explorerShaders';
import { ORB_RADIUS } from './explorerShape';

/** Où il est, vu du centre de l'Assistant (px, y vers le bas), et vers où il fait face (unitaire, y vers le haut, z vers nous). */
export interface ShieldFrame extends ShieldState {
  x: number;
  y: number;
  facing: readonly [number, number, number];
}

const pair = ([a, b]: readonly [number, number]) => `vec2(${a.toFixed(3)}, ${b.toFixed(3)})`;

const VERTEX = `#version 300 es
precision highp float;
/** Rayon, angle dans sa lame, rang (-1 : le moyeu). */
in vec3 aAt;
/** Lame, bord de lame. */
in vec2 aPlate;
uniform float uScale;
uniform float uDot;
uniform float uOpen;
uniform float uSince;
uniform vec3 uPlace;
uniform mat3 uTurn;
out vec3 vAt;
out float vEdge;
out float vWave;
const float SIZE = ${(SHIELD_PX / ORB_RADIUS).toFixed(4)};
const vec2 SLIDES[3] = vec2[3](${TIMES.slides.map(pair).join(', ')});
const float INNER[3] = float[3](${LAYERS.map(([from]) => from.toFixed(3)).join(', ')});
const float STEP = 6.28318 / ${PLATES.toFixed(1)};
/** Une course à vitesse constante, qui bute net à la fin. */
float run(vec2 when) {
  return clamp((uOpen - when.x) / (when.y - when.x), 0.0, 1.0);
}
void main() {
  float hub = run(${pair(TIMES.hub)});
  float r = aAt.x * hub;
  float a = aAt.y;
  float lift = 0.0;
  float out_ = hub;
  if (aAt.z > -0.5) {
    int layer = int(aAt.z + 0.5);
    float slide = run(SLIDES[layer]);
    // Les lames partent toutes de la même place ; chacune s'arrête à la sienne, un rang tournant à l'envers de l'autre.
    float way = layer == 1 ? -1.0 : 1.0;
    float fanned = min(aPlate.x, ${PLATES.toFixed(1)} * run(${pair(TIMES.fan)}));
    // Le verrou : un cran de plus, repris aussitôt.
    float lock = 0.07 * sin(3.14159 * slide) * way;
    a += way * STEP * (fanned + (layer == 1 ? 0.5 : 0.0)) + lock;
    r = aAt.x - (INNER[layer] - INNER[0]) * (1.0 - slide);
    // Replié, un rang attend sous le précédent.
    lift = -0.035 * float(layer) + 0.012 * mod(aPlate.x, 2.0) * (1.0 - slide);
    out_ = layer == 0 ? slide : step(0.001, run(${pair(TIMES.fan)}));
  }
  vec3 local = vec3(r * cos(a), r * sin(a), lift + 0.16 * (1.0 - r * r));
  float wave = exp(-pow((r - 3.2 * uSince) * 6.0, 2.0)) * exp(-3.0 * uSince);
  local.z -= 0.09 * wave;
  vec3 p = uPlace + uTurn * local * SIZE;
  float w = 1.0 - p.z / 44.0;
  vAt = uTurn * local * 1.2;
  vEdge = aPlate.y;
  vWave = wave;
  gl_Position = vec4(p.xy * uScale, 0.0, w);
  gl_PointSize = uDot * (1.0 + 0.3 * aPlate.y + 0.8 * wave) * out_;
  if (gl_PointSize < 0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vAt;
in float vEdge;
in float vWave;
uniform float uGlow;
out vec4 color;
${INK}
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  vec3 metal = vec3(0.58, 0.65, 0.76) * (0.8 + 0.35 * vAt.y);
  vec3 tint = mix(metal, palette(vAt, 0.0) * 1.15, 0.35 + 0.65 * vEdge);
  tint = mix(tint, vec3(1.0, 0.93, 0.8), clamp(0.75 * vWave + 0.35 * uGlow, 0.0, 0.9));
  float alpha = (1.0 - smoothstep(0.6, 1.0, r2)) * mix(0.72, 1.0, vEdge);
  color = vec4(bead(tint, q, r2) * alpha, alpha);
}`;

const DOT_PX = 2.5;

/** Repère du bouclier : son axe suit `facing`, qui n'est jamais tout droit vers nous. */
function shieldTurn([x, y, z]: readonly [number, number, number]): Float32Array {
  const flat = Math.hypot(x, y) || 1;
  const [ux, uy] = [-y / flat, x / flat];
  return new Float32Array([ux, uy, 0, -z * uy, z * ux, x * uy - y * ux, x, y, z]);
}

export function createShieldPainter(gl: Gl, colors: Float32Array) {
  const program = linkProgram(gl, VERTEX, FRAGMENT, ['aAt', 'aPlate']);
  if (!program) return null;
  const mesh = upload(gl, shieldDots(), [3, 2]);
  const { at } = program;
  return ({ x, y, facing, open, since, glow }: ShieldFrame, { time, box, density }: { time: number; box: number; density: number }) => {
    gl.useProgram(program.program);
    gl.uniform1f(at('uScale'), ORB_RADIUS / (box / 2));
    gl.uniform1f(at('uDot'), DOT_PX * density);
    gl.uniform1f(at('uOpen'), open);
    gl.uniform1f(at('uSince'), since);
    gl.uniform1f(at('uGlow'), glow);
    gl.uniform1f(at('uTime'), time);
    gl.uniform3fv(at('uColors'), colors);
    gl.uniform3f(at('uPlace'), x / ORB_RADIUS, -y / ORB_RADIUS, 0.6);
    gl.uniformMatrix3fv(at('uTurn'), false, shieldTurn(facing));
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.POINTS, 0, mesh.count);
    gl.bindVertexArray(null);
  };
}
