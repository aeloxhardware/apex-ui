/** Flammes et fumée d'un propulseur qui lâche : de petites boules de gaz traversées par le regard, texture faite de bruit. */
import { MOST_PUFFS, type Puff } from '@/utils/explorer/engineAgony';
import { createSprites, linkProgram, type Gl } from './explorerProgram';
import { ORB_RADIUS } from './explorerShape';

const VERTEX = `#version 300 es
precision highp float;
in vec4 aPuff;
in vec2 aLook;
uniform float uScale;
out vec2 vQ;
flat out vec3 vLook;
void main() {
  vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  vLook = vec3(aPuff.w, aLook);
  gl_Position = vec4((aPuff.xy + vQ * aPuff.z) * uScale, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vQ;
/** Chaleur, opacité, tirage. */
flat in vec3 vLook;
uniform float uTime;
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
void main() {
  float r2 = dot(vQ, vQ);
  if (r2 >= 1.0) discard;
  float heat = vLook.x;
  float deep = sqrt(1.0 - r2);
  float stride = 2.0 * deep / float(STEPS);
  vec3 drift = vec3(41.0, 17.0, 29.0) * vLook.z + vec3(0.0, -1.3 * uTime, 0.0);
  vec3 light = vec3(0.0);
  float through = 1.0;
  for (int i = 0; i < STEPS; i++) {
    vec3 p = vec3(vQ, deep - (float(i) + 0.5) * stride);
    float grain = 0.65 * noise(p * 2.1 + drift) + 0.35 * noise(p * 4.7 + drift * 1.7);
    float d = smoothstep(0.02, 0.5, 1.0 - length(p) + 1.3 * (grain - 0.55));
    if (d <= 0.0) continue;
    float stop = 1.0 - exp(-d * stride * mix(4.2, 2.6, heat));
    // Éclairée d'en haut : le dessous et le cœur restent sombres.
    vec3 smoke = mix(vec3(0.05), vec3(0.4, 0.39, 0.38), clamp(0.45 + 0.5 * p.y + 0.35 * p.z - 0.4 * d, 0.0, 1.0));
    float hot = clamp(heat * (0.35 + 0.8 * d) + 0.5 * heat * (grain - 0.5), 0.0, 1.0);
    vec3 fire = mix(vec3(0.75, 0.12, 0.02), vec3(1.0, 0.45, 0.06), smoothstep(0.1, 0.5, hot));
    fire = mix(fire, vec3(1.0, 0.86, 0.45), smoothstep(0.6, 1.0, hot));
    light += through * stop * mix(smoke, 1.5 * fire, smoothstep(0.03, 0.35, hot));
    through *= 1.0 - stop;
  }
  float alpha = 1.0 - through;
  color = vec4(min(light, 1.0), alpha * mix(1.0, 0.6, heat)) * vLook.y;
}`;

const FADE_IN_S = 0.04;

/** Dessine les bouffées, les plus vieilles d'abord ; `at` : centre du calque dans la fenêtre. */
export function createPuffPainter(gl: Gl) {
  const program = linkProgram(gl, VERTEX, FRAGMENT, ['aPuff', 'aLook']);
  if (!program) return null;
  const sprites = createSprites(gl, [4, 2], MOST_PUFFS);
  return (puffs: readonly Puff[], at: { x: number; y: number }, { time, box }: { time: number; box: number }) => {
    gl.useProgram(program.program);
    gl.uniform1f(program.at('uScale'), ORB_RADIUS / (box / 2));
    gl.uniform1f(program.at('uTime'), time);
    sprites.draw(
      puffs.map(({ x, y, radius, heat, age, life, seed }) => {
        const fade = Math.min(1, age / FADE_IN_S) * Math.min(1, (1.6 * (life - age)) / life);
        return [(x - at.x) / ORB_RADIUS, (at.y - y) / ORB_RADIUS, radius / ORB_RADIUS, heat, fade, seed];
      }),
    );
  };
}
