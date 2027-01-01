/** Dessine l'Assistant devenu humain (ADR 0022) : son corps en points, posé sur une surface invisible qui cache ce qui est derrière. */
import movesUrl from '@/assets/models/human-moves.bin?url';
import humanUrl from '@/assets/models/human-points.bin?url';
import { ORB_DROPS } from '@/utils/orbFluid';
import { HUMAN_PX, type HumanFrame } from '@/utils/explorer/human/human';
import { BONE_COUNT, CHEST } from '@/utils/explorer/human/humanBones';
import { learnMoves, readMoves } from '@/utils/explorer/human/humanMoves';
import { linkProgram, type Gl } from './explorerProgram';
import { INK } from './explorerShaders';
import { ORB_RADIUS } from './explorerShape';

/** Place d'un sommet porté par ses deux os, dans le repère de la sphère. */
const SKIN = `
uniform mat4 uBones[${BONE_COUNT}];
uniform mat3 uTurn;
uniform float uScale;
const float SIZE = ${(HUMAN_PX / ORB_RADIUS).toFixed(4)};
mat4 carrier(vec2 bones, float share) {
  return uBones[int(bones.x)] * share + uBones[int(bones.y)] * (1.0 - share);
}
vec3 placed(mat4 m, vec3 at) {
  return uTurn * ((m * vec4(at / 30000.0, 1.0)).xyz - vec3(0.0, ${CHEST.toFixed(3)}, 0.0)) * SIZE;
}
vec4 project(vec3 p) {
  float w = 1.0 - p.z / 44.0;
  return vec4(p.xy * uScale, -p.z / 24.0 * w, w);
}`;

const POINTS_VERTEX = `#version 300 es
precision highp float;
in vec3 aAt;
in vec2 aBones;
in vec3 aNormal;
in float aShare;
in vec3 aTone;
in float aFine;
uniform float uDot;
/** Où en est la métamorphose. */
uniform float uGrown;
flat out vec3 vTone;
${SKIN}
${INK}
void main() {
  mat4 m = carrier(aBones, aShare);
  vec3 p = placed(m, aAt);
  vec3 n = normalize(uTurn * (mat3(m) * aNormal) + 1e-5);
  float chance = fract(float(gl_VertexID) * 0.618034);
  // Il coule de la sphère : les jambes d'abord, de la hanche aux pieds, puis les bras jusqu'aux doigts, puis le buste et la tête.
  vec3 rest = aAt / 30000.0;
  bool leg = rest.y < 0.52 && abs(rest.x) < 0.16;
  bool arm = !leg && aBones.x > 4.5;
  float order = leg ? 0.26 * (0.52 - rest.y) / 0.52 : arm ? 0.24 + 0.2 * abs(rest.x) / 0.3 : 0.36 + 0.24 * clamp((rest.y - 0.5) / 0.5, 0.0, 1.0);
  float k = clamp((uGrown - order - 0.07 * chance) / 0.32, 0.0, 1.0);
  k = k * k * k * (k * (6.0 * k - 15.0) + 10.0);
  float up = 1.0 - 2.0 * fract(float(gl_VertexID) * 0.7548777);
  float a = 6.28318 * chance;
  vec3 any = vec3(sqrt(1.0 - up * up) * vec2(cos(a), sin(a)), up).xzy;
  // Chacun part du côté de la sphère qui regarde sa place, et y va en tournant un peu.
  vec3 ball = normalize(any * 0.8 + normalize(p + 1e-4));
  vec3 at = mix(ball, p, k) + 0.55 * sin(3.14159 * k) * cross(normalize(p - ball + 1e-4), vec3(any.z, 0.0, -any.x));
  float light = 0.68 + 0.62 * clamp(dot(n, normalize(vec3(-0.4, 0.55, 0.75))), 0.0, 1.0);
  vTone = mix(palette(at / max(1.0, length(at)), 0.0), aTone * light, k);
  float facing = mix(1.0, smoothstep(-0.02, 0.22, n.z), k);
  float shown = smoothstep(0.0, 0.1, k);
  gl_Position = project(at);
  gl_PointSize = uDot * aFine * facing * shown;
  if (gl_PointSize < 0.2) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

const POINTS_FRAGMENT = `#version 300 es
precision highp float;
flat in vec3 vTone;
out vec4 color;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(q, q);
  if (r2 > 1.0) discard;
  float alpha = 1.0 - smoothstep(0.55, 1.0, r2);
  color = vec4(vTone * (1.06 - 0.16 * r2) * alpha, alpha);
}`;

const SOLID_VERTEX = `#version 300 es
precision highp float;
in vec3 aAt;
in vec2 aBones;
in float aShare;
${SKIN}
void main() {
  gl_Position = project(placed(carrier(aBones, aShare), aAt));
}`;

const SOLID_FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
void main() {
  color = vec4(0.0);
}`;

/** Diamètre d'un point, en part de la taille : plus petit que leur écart (`SPACING` du script), pour qu'on voie toujours des points. */
const DOT = 0.0076;
const POINT_BYTES = 16;
const SOLID_BYTES = 12;

interface Model {
  points: Uint8Array;
  solid: Uint8Array;
  faces: Uint8Array;
  counts: { points: number; faces: number };
}

/** Lit le fichier de `scripts/human/bake_human.py` : un en-tête JSON, les points, la surface, ses triangles. */
function readHuman(file: ArrayBuffer): Model {
  const long = new DataView(file).getUint32(0, true);
  const { points, solid, faces } = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))) as Record<string, number>;
  const counts = { points: points ?? 0, faces: faces ?? 0 };
  const from = 4 + long;
  const then = from + counts.points * POINT_BYTES;
  const last = then + (solid ?? 0) * SOLID_BYTES;
  return {
    points: new Uint8Array(file, from, then - from),
    solid: new Uint8Array(file, then, last - then),
    faces: new Uint8Array(file, last, counts.faces * 6),
    counts,
  };
}

let model: Promise<Model> | null = null;
/** Lu une seule fois ; un échec se retente à la sortie suivante. */
const loadHuman = (): Promise<Model> =>
  (model ??= Promise.all([humanUrl, movesUrl].map((url) => fetch(url).then((response) => response.arrayBuffer())))
    .then(([body, moves]) => {
      if (!body || !moves) throw new Error('fichiers absents');
      learnMoves(readMoves(moves));
      return readHuman(body);
    })
    .catch((error: unknown) => {
      model = null;
      throw error;
    }));

type Attribute = readonly [width: number, type: 'SHORT' | 'BYTE' | 'UNSIGNED_BYTE', normalized: boolean, offset: number];

function buffer(gl: Gl, data: Uint8Array, stride: number, attributes: readonly Attribute[], faces?: Uint8Array) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  attributes.forEach(([width, type, normalized, offset], i) => {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, width, gl[type], normalized, stride, offset);
  });
  if (faces) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  return vao;
}

const send = (gl: Gl, { points, solid, faces, counts }: Model) => ({
  counts,
  points: buffer(gl, points, POINT_BYTES, [
    [3, 'SHORT', false, 0],
    [2, 'UNSIGNED_BYTE', false, 6],
    [3, 'BYTE', true, 8],
    [1, 'UNSIGNED_BYTE', true, 11],
    [3, 'UNSIGNED_BYTE', true, 12],
    [1, 'UNSIGNED_BYTE', true, 15],
  ]),
  solid: buffer(
    gl,
    solid,
    SOLID_BYTES,
    [
      [3, 'SHORT', false, 0],
      [2, 'UNSIGNED_BYTE', false, 6],
      [1, 'UNSIGNED_BYTE', true, 8],
    ],
    faces,
  ),
});

/** Tourné de `yaw` sur lui-même, puis incliné de `roll` à l'écran. */
function facing(yaw: number, roll: number): Float32Array {
  const [cy, sy, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(roll), Math.sin(roll)];
  return new Float32Array([cr * cy, sr * cy, -sy, -sr, cr, 0, cr * sy, sr * sy, cy]);
}

const COLORS = new Float32Array(ORB_DROPS.flatMap(({ color }) => [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16) / 255)));

export function createHumanPainter(gl: Gl) {
  const dots = linkProgram(gl, POINTS_VERTEX, POINTS_FRAGMENT, ['aAt', 'aBones', 'aNormal', 'aShare', 'aTone', 'aFine']);
  const hull = linkProgram(gl, SOLID_VERTEX, SOLID_FRAGMENT, ['aAt', 'aBones', 'aShare']);
  if (!dots || !hull) return null;
  let sent: ReturnType<typeof send> | null = null;
  loadHuman().then(
    (read) => (sent = send(gl, read)),
    (error: unknown) => console.warn('Assistant humain indisponible :', error),
  );
  const pose = ({ program, at }: typeof dots, { bones, yaw, roll }: HumanFrame, scale: number) => {
    gl.useProgram(program);
    gl.uniformMatrix4fv(at('uBones'), false, bones);
    gl.uniformMatrix3fv(at('uTurn'), false, facing(yaw, roll));
    gl.uniform1f(at('uScale'), scale);
  };
  return {
    ready: () => sent !== null,
    draw: (human: HumanFrame, { time, box, density }: { time: number; box: number; density: number }) => {
      if (!sent) return;
      const scale = ORB_RADIUS / (box / 2);
      gl.enable(gl.DEPTH_TEST);
      if (human.grown >= 1) {
        pose(hull, human, scale);
        gl.colorMask(false, false, false, false);
        gl.bindVertexArray(sent.solid);
        gl.drawElements(gl.TRIANGLES, 3 * sent.counts.faces, gl.UNSIGNED_SHORT, 0);
        gl.colorMask(true, true, true, true);
      }
      // Les points ne se cachent pas entre eux : seule la surface cache.
      gl.depthMask(false);
      pose(dots, human, scale);
      gl.uniform1f(dots.at('uTime'), time);
      gl.uniform3fv(dots.at('uColors'), COLORS);
      gl.uniform1f(dots.at('uDot'), DOT * HUMAN_PX * density);
      gl.uniform1f(dots.at('uGrown'), human.grown);
      gl.bindVertexArray(sent.points);
      gl.drawArrays(gl.POINTS, 0, sent.counts.points);
      gl.bindVertexArray(null);
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
