/** Dessine le jet arc-en-ciel : un cylindre de feu suivi le long de son ruban, traversé par le regard, filaments et langues faits de bruit. */
import { MOST_SLICES, type Ribbon } from '@/utils/explorer/rainbowJet';
import { linkProgram, type Gl } from './explorerProgram';
import { ORB_RADIUS } from './explorerShape';

/** Le ruban déborde du jet : les langues de feu en sortent (part de sa demi-largeur). */
const SPILL = 1.7;

const VERTEX = `#version 300 es
precision highp float;
in vec2 aAt;
/** En travers (-1 à 1), âge, naissance. */
in vec3 aFire;
uniform float uScale;
out vec3 vFire;
void main() {
  vFire = aFire;
  gl_Position = vec4(aAt * uScale, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vFire;
uniform float uTime;
/** Naissance de la dernière tranche, temps depuis la coupure, tirage du jet. */
uniform vec3 uJet;
out vec4 color;
const int STEPS = 9;
float hash(vec3 p) {
  p = fract(p * 0.3183 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
vec3 rainbow(float k) {
  // Rouge, orange, jaune, vert, bleu, violet : six bandes de même largeur, fondues.
  const vec3 INKS[6] = vec3[6](vec3(1.0, 0.07, 0.08), vec3(1.0, 0.42, 0.02), vec3(1.0, 0.86, 0.05), vec3(0.06, 0.82, 0.2), vec3(0.08, 0.36, 1.0), vec3(0.62, 0.12, 0.95));
  float x = clamp(k, 0.0, 1.0) * 5.0;
  int i = int(min(x, 4.0));
  return mix(INKS[i], INKS[i + 1], smoothstep(0.25, 0.75, x - float(i)));
}
void main() {
  float across = vFire.x * ${SPILL.toFixed(2)};
  float age = vFire.y;
  // Le grain est attaché au gaz : il file avec lui, étiré dans le sens du jet, et se tord en vieillissant.
  float along = vFire.z * 17.0 + uJet.z * 31.0;
  float curl = (noise(vec3(along * 0.45, uTime * 1.6, uJet.z)) - 0.5) * 0.9 * age;
  float stride = 2.6 / float(STEPS);
  vec3 light = vec3(0.0);
  float through = 1.0;
  for (int i = 0; i < STEPS; i++) {
    float z = 1.3 - (float(i) + 0.5) * stride;
    vec2 q = vec2(across + curl, z);
    float r = length(q);
    vec3 p = vec3(q * 2.1, along * 0.6);
    float slow = noise(p + vec3(0.0, 0.0, uTime * 0.6));
    float fine = noise(vec3(q * 5.2, along * 1.5) + 5.0 * slow);
    float grain = 0.62 * slow + 0.38 * fine;
    // Plein à la tuyère ; en vieillissant, le bruit le ronge et le découpe en langues.
    float d = 1.08 - r - (0.35 + 1.5 * age) * (0.86 - grain) - 0.9 * age * age * age;
    d = smoothstep(0.0, 0.55, d);
    if (d <= 0.0) continue;
    float stop = 1.0 - exp(-d * stride * mix(5.0, 2.4, age));
    vec3 tint = rainbow(0.5 + 0.64 * q.x + 0.3 * (grain - 0.5));
    float hot = smoothstep(0.45, 1.0, d * (1.15 - r)) * (1.0 - 0.75 * age);
    vec3 fire = mix(tint * (0.45 + 0.8 * d), mix(tint, vec3(1.0, 0.96, 0.85), 0.5), hot * smoothstep(0.45, 0.75, grain));
    fire = mix(vec3(1.0, 0.98, 0.94), fire, smoothstep(0.0, 0.09, age + 0.05 * r));
    light += through * stop * fire;
    through *= 1.0 - stop;
  }
  // Coupé de la tuyère, son bout s'effile au lieu de finir net.
  float cut = uJet.y <= 0.0 ? 1.0 : smoothstep(0.0, 0.05 + 0.6 * uJet.y, uJet.x - vFire.z);
  float fade = (1.0 - smoothstep(0.82, 1.0, age)) * cut;
  // Du feu : il éclaire plus qu'il ne cache.
  color = vec4(min(1.12 * light, 1.0), 0.78 * (1.0 - through)) * fade;
}`;

const FLOATS = 5;

/** `at` : centre du calque dans la fenêtre, `box` : son côté (px). */
export function createRainbowPainter(gl: Gl) {
  const program = linkProgram(gl, VERTEX, FRAGMENT, ['aAt', 'aFire']);
  if (!program) return null;
  const data = new Float32Array(2 * MOST_SLICES * FLOATS);
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 4 * FLOATS, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 4 * FLOATS, 8);
  gl.bindVertexArray(null);
  const fill = ({ points }: Ribbon, at: { x: number; y: number }) => {
    points.forEach(({ x, y, nx, ny, half, age, born }, i) => {
      [-1, 1].forEach((side, k) => {
        const reach = side * half * SPILL;
        data.set([(x + nx * reach - at.x) / ORB_RADIUS, (at.y - y - ny * reach) / ORB_RADIUS, side, age, born], (2 * i + k) * FLOATS);
      });
    });
  };
  return (ribbons: readonly Ribbon[], at: { x: number; y: number }, { time, box }: { time: number; box: number }) => {
    gl.useProgram(program.program);
    gl.uniform1f(program.at('uScale'), ORB_RADIUS / (box / 2));
    gl.uniform1f(program.at('uTime'), time);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    ribbons.forEach((ribbon, i) => {
      fill(ribbon, at);
      gl.uniform3f(program.at('uJet'), ribbon.last, ribbon.cut, i);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * ribbon.points.length);
    });
    gl.bindVertexArray(null);
  };
}
