/** Dessine les pièces d'or du trésor : des disques épais qui tournent sur eux-mêmes, sans texture. */
import { MOST_COINS, type Coin } from '@/utils/explorer/coinShower';
import { createSprites, linkProgram, type Gl } from './explorerProgram';
import { ORB_RADIUS } from './explorerShape';

const VERTEX = `#version 300 es
precision highp float;
in vec4 aCoin;
in vec2 aTurn;
uniform float uScale;
out vec2 vQ;
flat out vec2 vFace;
flat out float vFade;
void main() {
  vec2 q = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0) * 1.2;
  vQ = q;
  vFace = vec2(cos(aTurn.y), sin(aTurn.y));
  vFade = aCoin.w;
  float c = cos(aTurn.x), s = sin(aTurn.x);
  gl_Position = vec4((aCoin.xy + mat2(c, s, -s, c) * q * aCoin.z) * uScale, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vQ;
/** Cosinus et sinus de son tour. */
flat in vec2 vFace;
flat in float vFade;
out vec4 color;
const float THICK = 0.16;
void main() {
  float wide = max(abs(vFace.x), 0.02);
  // La face tournée vers nous, décalée de la demi-épaisseur ; la tranche dépasse de l'autre côté.
  float shift = THICK * vFace.y * sign(vFace.x + 1e-4);
  float r = length(vec2((vQ.x - shift) / wide, vQ.y));
  float reach = abs(shift) + wide * sqrt(max(0.0, 1.0 - vQ.y * vQ.y));
  float soft = fwidth(vQ.y) * 1.2;
  float inside = smoothstep(0.0, soft, reach - abs(vQ.x)) * smoothstep(0.0, soft, 1.0 - abs(vQ.y));
  if (inside <= 0.0) discard;
  float shine = pow(max(0.0, 0.75 * wide + 0.5 * shift / THICK), 3.0);
  vec3 face = mix(vec3(0.8, 0.5, 0.08), vec3(1.0, 0.84, 0.36), shine);
  // Un bord en relief et un rond au milieu.
  face *= 1.0 + 0.28 * smoothstep(0.76, 0.82, r) - 0.25 * smoothstep(0.66, 0.74, r) * (1.0 - smoothstep(0.76, 0.82, r));
  face *= 1.0 + 0.22 * (1.0 - smoothstep(0.3, 0.38, r));
  vec3 rim = vec3(0.62, 0.36, 0.05) * (1.0 + 0.35 * vQ.y);
  vec3 gold = mix(face, rim, smoothstep(0.97, 1.03, r));
  color = vec4(min(gold, 1.0), 1.0) * inside * vFade;
}`;

const FADE_S = 0.35;

/** `at` : centre du calque dans la fenêtre, `box` : son côté (px). */
export function createCoinPainter(gl: Gl) {
  const program = linkProgram(gl, VERTEX, FRAGMENT, ['aCoin', 'aTurn']);
  if (!program) return null;
  const sprites = createSprites(gl, [4, 2], MOST_COINS);
  return (coins: readonly Coin[], at: { x: number; y: number }, box: number) => {
    gl.useProgram(program.program);
    gl.uniform1f(program.at('uScale'), ORB_RADIUS / (box / 2));
    sprites.draw(
      coins.map(({ x, y, radius, tilt, turn, age, life }) => {
        const fade = Math.min(1, (life - age) / FADE_S);
        return [(x - at.x) / ORB_RADIUS, (at.y - y) / ORB_RADIUS, radius / ORB_RADIUS, fade, tilt, turn];
      }),
    );
  };
}
