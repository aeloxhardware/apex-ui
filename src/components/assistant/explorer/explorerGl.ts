/** Rendu WebGL2 de l'Assistant sorti de sa bulle, dans un petit calque qui le suit. Un seul passage, sans texture. */
import { ORB_DROPS } from '@/utils/orbFluid';
import { BANDS, type Band, type Puff } from '@/utils/explorer/engineAgony';
import { fleshAt, type HumanFrame } from '@/utils/explorer/human/human';
import type { Ribbon } from '@/utils/explorer/rainbowJet';
import type { Coin } from '@/utils/explorer/coinShower';
import type { Loose } from '@/utils/explorer/jettison';
import type { Teardown } from '@/utils/explorer/engineTeardown';
import type { Vec3 } from '@/utils/explorer/explorerGaze';
import { CANNON_LEAN, CANNON_TILT, cannonDots, sprout } from './explorerCannon';
import { createCoinPainter } from './explorerCoins';
import { jetDots } from './explorerJet';
import { linkProgram, upload, type Gl, type Program } from './explorerProgram';
import { createHumanPainter } from './explorerHumanGl';
import { createRainbowPainter } from './explorerRainbow';
import { createPuffPainter } from './explorerPuffs';
import { createShieldPainter, type ShieldFrame } from './explorerShield';
import {
  DOTS_FRAGMENT,
  DOTS_VERTEX,
  FLAME_FRAGMENT,
  JET_VERTEX,
  PART_DOTS_FRAGMENT,
  PART_DOTS_VERTEX,
  PART_VERTEX,
} from './explorerShaders';
import {
  ASIDE,
  flameProfile,
  LEAN,
  NOZZLE_R,
  NOZZLE_Y,
  ORB_DOTS,
  ORB_RADIUS,
  PUPIL_AT,
  revolve,
  SAG,
  spherePoints,
  SPLAY,
  THRUSTER,
  thrusterDonors,
  thrusterDots,
  type Surface,
} from './explorerShape';

/** Côté du calque (px), et le même quand le canon est sorti, ou qu'il laisse un arc-en-ciel ou des pièces derrière lui. */
const BOX = 260;
const CANNON_BOX = 1100;
/** Et le temps que se dissipent les bouffées d'un propulseur en panne, qui restent derrière lui. */
const PUFF_BOX = 760;
/** Diamètre des points (px) : ceux des propulseurs sont bien plus fins. */
const DOT_PX = 3.6;
/** Le gros point du regard. */
const PUPIL_PX = 17;
const CANNON_DOT_PX = 4;
const THRUSTER_DOT_PX = 1.9;
const JET_DOT_PX = 2.1;

export interface ExplorerFrame {
  time: number;
  roll: number;
  pitch: number;
  spin: number;
  /** Direction du regard. */
  gaze: Vec3;
  /** Propulseurs sortis : 0 rentrés, 1 en place. */
  gear: number;
  thrust: readonly [number, number];
  /** Propulseurs allumés (1) ou en panne (0). */
  power: readonly [number, number];
  /** Bandes d'anneaux de chaque propulseur, du sommet à la tuyère, et son écart sur son bras (rayons de sphère) ; 0 : en place. */
  works: readonly [readonly Band[], readonly Band[]];
  arms: readonly [number, number];
  /** Réacteur démonté en vue éclatée ; `null` : un propulseur ordinaire. */
  jets: readonly [Teardown | null, Teardown | null];
  /** Ce que crache un propulseur en panne, et le centre de l'Assistant, dans la fenêtre (px). */
  puffs: readonly Puff[];
  coins: readonly Coin[];
  /** Jets arc-en-ciel. */
  ribbons: readonly Ribbon[];
  /** Son corps d'humain, à la place de la sphère ; `null` : il ne l'est pas. */
  human: HumanFrame | null;
  /** Ses réacteurs éjectés, dans la fenêtre ; `null` : ils sont en place, ou celui-là a explosé. */
  loose: readonly [Loose | null, Loose | null] | null;
  /** Le bouclier qu'il tend. */
  shield: ShieldFrame | null;
  at: { x: number; y: number };
  /** Angle du dernier cercle de points de chaque propulseur (rad). */
  wheels: readonly [number, number];
  /** Balayage en cours (0 à 1). */
  scan: number;
  /** Canon : sorti de `k` (0 à 1), pointé vers `angle` (rad, 0 vers le bas de l'écran), sa taille et son recul (rayons de sphère). */
  arm: { k: number; angle: number; size: number; kick: number };
}

type Mat3 = Float32Array;

/** Rotation autour de X, puis Y, puis Z (matrice en colonnes). */
export function rotation(x: number, y: number, z: number): Mat3 {
  const [cx, sx, cy, sy, cz, sz] = [Math.cos(x), Math.sin(x), Math.cos(y), Math.sin(y), Math.cos(z), Math.sin(z)];
  return new Float32Array([
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx,
  ]); // prettier-ignore
}

const COLORS = new Float32Array(ORB_DROPS.flatMap(({ color }) => [1, 3, 5].map((k) => parseInt(color.slice(k, k + 2), 16) / 255)));

type Uploaded = ReturnType<typeof upload>;

interface Part {
  mesh: Uploaded;
  place: readonly [number, number, number];
  size: readonly [number, number, number];
  turn: Mat3;
}

function drawPart(gl: Gl, { at }: Program, { mesh, place, size, turn }: Part) {
  gl.uniform3f(at('uPlace'), ...place);
  gl.uniform3f(at('uSize'), ...size);
  gl.uniformMatrix3fv(at('uTurn'), false, turn);
  gl.bindVertexArray(mesh.vao);
  if (mesh.indexed) gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  else gl.drawArrays(gl.POINTS, 0, mesh.count);
}

/** Ouverture du regard, avec les propulseurs : un peu plus grand que sa taille, puis il s'y cale. */
export const gearOut = (gear: number): number => (gear <= 0 ? 0 : gear >= 1 ? 1 : 1 + 2.2 * (gear - 1) ** 3 + 1.2 * (gear - 1) ** 2);

const smooth = (k: number) => {
  const t = Math.min(1, Math.max(0, k));
  return t * t * (3 - 2 * t);
};

const STILL = new Float32Array(3 * BANDS);
const CLOSED = { size: THRUSTER, away: 0, tilt: 0 };

/** Place des deux propulseurs ; leurs points s'y rendent depuis la sphère à mesure que `gear` monte. */
function thrustersOf(f: ExplorerFrame) {
  // Canon sorti : ils pivotent autour de la sphère et pointent vers l'avant, de part et d'autre.
  const k = f.arm.k * f.arm.k * (3 - 2 * f.arm.k);
  const swing = k * f.arm.angle;
  return f.thrust.map((thrust, i) => {
    const side = i === 0 ? -1 : 1;
    const jet = f.jets[i] ?? null;
    const { size, away, tilt } = jet ?? CLOSED;
    const aside = side * (ASIDE + (f.arms[i] ?? 0) + away);
    return {
      side,
      thrust,
      jet,
      wheel: f.wheels[i] ?? 0,
      bands: (i === 0 ? f.works[0] : f.works[1]).flat(),
      size,
      turn: rotation(tilt - 0.6 * f.pitch, 0, swing + (1 - k) * (side * SPLAY - LEAN * f.roll)),
      place: [aside * Math.cos(swing), aside * Math.sin(swing) + SAG, 0] as const,
      /** La flamme attend que la tuyère soit là. Tournés vers la cible, ils ne poussent plus. */
      burn: smooth((f.gear - 0.75) / 0.25) * (1 - k) * (f.power[i] ?? 1),
    };
  });
}
type Thruster = ReturnType<typeof thrustersOf>[number];

/** Éjectés, ils ne suivent plus le corps : la rotation de celui-ci (`body`) est défaite. */
function looseThrusters({ loose, at }: ExplorerFrame, body: Mat3): Thruster[] {
  const undo = (x: number, y: number) => [0, 3, 6].map((c) => (body[c] ?? 0) * x + (body[c + 1] ?? 0) * y);
  return (loose ?? []).flatMap((engine, i) => {
    if (!engine) return [];
    const [x = 0, y = 0] = undo((engine.x - at.x) / ORB_RADIUS, (at.y - engine.y) / ORB_RADIUS);
    const [c, s] = [Math.cos(engine.turn), Math.sin(engine.turn)];
    const turn = new Float32Array([...undo(c, s), ...undo(-s, c), ...[2, 5, 8].map((k) => body[k] ?? 0)]);
    const { thrust } = engine;
    const side = i === 0 ? -1 : 1;
    return [
      { side, thrust, jet: null, wheel: 9 * thrust, bands: [...STILL], size: THRUSTER, turn, place: [x, y, 0] as const, burn: thrust },
    ];
  });
}

function ink(gl: Gl, { at }: Program, { time }: ExplorerFrame) {
  gl.uniform1f(at('uTime'), time);
  gl.uniform3fv(at('uColors'), COLORS);
}

function drawThrusters(gl: Gl, tools: Tools, f: ExplorerFrame, thrusters: readonly Thruster[], density: number) {
  const { shell, thruster } = tools;
  ink(gl, shell, f);
  gl.uniformMatrix3fv(shell.at('uSpin'), false, rotation(0, f.spin, 0));
  gl.uniform1f(shell.at('uEmerge'), f.loose ? 1 : f.gear);
  gl.uniform1f(shell.at('uDotFrom'), DOT_PX * density);
  gl.uniform1f(shell.at('uFlow'), 0);
  gl.uniform4f(shell.at('uPaint'), 0.8, 0.87, 1, 0.35);
  gl.uniform3f(shell.at('uGlow'), 0.75, 0.95, 1);
  gl.uniform1f(shell.at('uShade'), 0);
  gl.uniform1f(shell.at('uDot'), THRUSTER_DOT_PX * density);
  for (const { side, thrust, wheel, bands, size, turn, place, jet } of thrusters) {
    if (jet) continue;
    gl.uniform1f(shell.at('uHeat'), thrust);
    gl.uniform1f(shell.at('uWheel'), wheel);
    gl.uniform3fv(shell.at('uBands'), bands);
    drawPart(gl, shell, { mesh: side < 0 ? thruster.left.mesh : thruster.right.mesh, place, size: [size, size, size], turn });
  }
}

/** Le réacteur démonté : bien plus de points, et tout son intérieur. */
function drawJets(gl: Gl, { jet: program, inside }: Tools, f: ExplorerFrame, thrusters: readonly Thruster[], density: number) {
  ink(gl, program, f);
  gl.uniform1f(program.at('uFlow'), 0.35);
  gl.uniform4f(program.at('uPaint'), 0.8, 0.87, 1, 0.35);
  gl.uniform3f(program.at('uGlow'), 1, 0.5, 0.16);
  gl.uniform1f(program.at('uShade'), 0.7);
  gl.uniform1f(program.at('uDot'), JET_DOT_PX * density);
  gl.uniform1f(program.at('uHeat'), 0.6 + 0.2 * Math.sin(2.5 * f.time));
  for (const { jet, size, turn, place } of thrusters) {
    if (!jet) continue;
    gl.uniform1f(program.at('uOpen'), jet.open);
    gl.uniform3fv(program.at('uParts'), jet.parts);
    drawPart(gl, program, { mesh: inside, place, size: [size, size, size], turn });
  }
}

function drawCannon(gl: Gl, { shell, cannon }: Tools, f: ExplorerFrame, density: number) {
  const { k, angle, size, kick } = f.arm;
  const { wide, long } = sprout(k);
  // Le dessus reste en haut, qu'il vise à gauche ou à droite.
  const up = Math.sin(angle) >= 0 ? 1 : -1;
  ink(gl, shell, f);
  gl.uniform1f(shell.at('uEmerge'), 1);
  gl.uniform1f(shell.at('uFlow'), 0.75);
  gl.uniform4f(shell.at('uPaint'), 0.74, 0.78, 0.84, 0.72);
  gl.uniform3f(shell.at('uGlow'), 1, 0.46, 0.18);
  gl.uniform1f(shell.at('uShade'), 1);
  gl.uniform1f(shell.at('uDot'), CANNON_DOT_PX * density);
  gl.uniform1f(shell.at('uHeat'), k);
  gl.uniform1f(shell.at('uWheel'), 5 * f.time);
  gl.uniform3fv(shell.at('uBands'), STILL);
  drawPart(gl, shell, {
    mesh: cannon,
    place: [-kick * Math.sin(angle), kick * Math.cos(angle), 0],
    size: [up * size * wide, size * long, size * wide],
    turn: rotation(CANNON_TILT, -up * CANNON_LEAN, angle),
  });
}

function drawFlames(gl: Gl, { flame, plume }: Tools, f: ExplorerFrame, thrusters: readonly Thruster[]) {
  thrusters.forEach(({ burn, thrust, size, turn, place }, i) => {
    // Souffle lent et faible : aucun battement visible.
    const breath = 1 + 0.07 * Math.sin(f.time * 7 + i * 2) + 0.04 * Math.sin(f.time * 11.3 + i);
    const down = (NOZZLE_Y - 0.12) * size;
    const at = [place[0] + (turn[3] ?? 0) * down, place[1] + (turn[4] ?? 0) * down, place[2] + (turn[5] ?? 0) * down] as const;
    if (burn <= 0) return;
    const width = NOZZLE_R * size * 0.85 * burn;
    gl.uniform1f(flame.at('uHeat'), thrust);
    drawPart(gl, flame, { mesh: plume, place: at, size: [width, (0.2 + 1.2 * thrust) * breath * burn, width], turn });
  });
}

function drawDots(gl: Gl, { dots, points }: Tools, f: ExplorerFrame, density: number) {
  // Devenu humain, ses points fondent à mesure que le corps prend leur place.
  const left = f.human ? 1 - fleshAt(f.human.grown) : 1;
  if (left <= 0) return;
  gl.uniformMatrix3fv(dots.at('uSpin'), false, rotation(0, f.spin, 0));
  gl.uniform1f(dots.at('uScan'), f.scan);
  gl.uniform1f(dots.at('uDot'), DOT_PX * density * left);
  // Il s'ouvre avec les propulseurs : dans la bulle, la sphère n'a pas de regard.
  gl.uniform4f(dots.at('uPupil'), ...f.gaze, Math.max(0, gearOut(f.gear)));
  gl.uniform2f(dots.at('uPupilDot'), PUPIL_AT, PUPIL_PX * density * left);
  ink(gl, dots, f);
  gl.bindVertexArray(points.vao);
  gl.drawArrays(gl.POINTS, 0, points.count);
}

/** Un propulseur : ses points, et pour chacun le point de la sphère d'où il sort, rechoisi à chaque sortie ou rentrée. */
function createThruster(gl: Gl, dots: Float32Array, sphere: Float32Array, side: number) {
  const mesh = upload(gl, dots, [3, 3, 1]);
  const buffer = gl.createBuffer();
  gl.bindVertexArray(mesh.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, (dots.length / 7) * 16, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 16, 0);
  gl.bindVertexArray(null);
  const seed = (spin: number) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, thrusterDonors(dots, sphere, side, spin));
  };
  return { mesh, seed };
}

/** Ce qui ne sert que de temps en temps. */
function createExtras(gl: Gl) {
  const [puffs, coins, rainbow] = [createPuffPainter(gl), createCoinPainter(gl), createRainbowPainter(gl)];
  const [human, shield] = [createHumanPainter(gl), createShieldPainter(gl, COLORS)];
  return puffs && coins && rainbow && human && shield ? { puffs, coins, rainbow, human, shield } : null;
}

function createTools(gl: Gl) {
  const dots = linkProgram(gl, DOTS_VERTEX, DOTS_FRAGMENT, ['aPoint']);
  const shell = linkProgram(gl, PART_DOTS_VERTEX, PART_DOTS_FRAGMENT, ['aPosition', 'aNormal', 'aKind', 'aSource']);
  const flame = linkProgram(gl, PART_VERTEX, FLAME_FRAGMENT, ['aPosition', 'aNormal']);
  const jet = linkProgram(gl, JET_VERTEX, PART_DOTS_FRAGMENT, ['aPosition', 'aNormal', 'aPart']);
  const extras = createExtras(gl);
  if (!jet || !dots || !shell || !flame || !extras) return null;
  const solid = ({ vertices, indices }: Surface) => upload(gl, vertices, [3, 3], indices);
  const sphere = spherePoints(ORB_DOTS);
  const around = thrusterDots();
  return {
    dots,
    shell,
    flame,
    jet,
    ...extras,
    inside: upload(gl, jetDots(), [3, 3, 3]),
    // Le dernier point est celui du regard ; le shader le place.
    points: upload(gl, new Float32Array([...sphere, 0, 0, 0]), [3]),
    thruster: { left: createThruster(gl, around, sphere, -1), right: createThruster(gl, around, sphere, 1) },
    cannon: upload(gl, cannonDots(), [3, 3, 1]),
    plume: solid(revolve(flameProfile(), 28)),
  };
}
type Tools = NonNullable<ReturnType<typeof createTools>>;

export interface ExplorerPainter {
  draw: (frame: ExplorerFrame) => void;
  dispose: () => void;
}

interface Ready {
  canvas: HTMLCanvasElement;
  painter: ExplorerPainter;
}

let ready: Ready | null = null;

/** Prépare le rendu à l'avance, au survol de la bulle : compiler les shaders à la sortie de la sphère la figeait un instant. */
export function prepareExplorer() {
  if (ready) return;
  const canvas = document.createElement('canvas');
  const painter = createExplorerPainter(canvas);
  if (painter) ready = { canvas, painter };
}

/** Prend le rendu préparé, ou en prépare un ; `null` si la carte graphique ne le permet pas. */
export function takeExplorer(): Ready | null {
  prepareExplorer();
  const taken = ready;
  ready = null;
  return taken;
}

/** Choisit un programme et lui donne la pose du corps, à l'échelle d'un calque de côté `box`. */
function pose(gl: Gl, { program, at }: Program, body: Mat3, box: number) {
  gl.useProgram(program);
  gl.uniformMatrix3fv(at('uBody'), false, body);
  gl.uniform1f(at('uScale'), ORB_RADIUS / (box / 2));
}

const isWide = ({ arm, ribbons, coins, loose }: ExplorerFrame) => arm.k > 0 || loose !== null || coins.length > 0 || ribbons.length > 0;
const boxFor = (frame: ExplorerFrame) => {
  if (isWide(frame)) return CANNON_BOX;
  return frame.human || frame.puffs.length > 0 || frame.jets.some(Boolean) ? PUFF_BOX : BOX;
};

function thrustersToDraw(frame: ExplorerFrame, body: Mat3): Thruster[] {
  if (frame.loose) return looseThrusters(frame, body);
  return frame.gear > 0 ? thrustersOf(frame) : [];
}

/** Ce qu'il laisse dans l'air. */
function drawAir(tools: Tools, { puffs, coins, ribbons, at, time }: ExplorerFrame, box: number) {
  if (puffs.length > 0) tools.puffs(puffs, at, { time, box });
  if (ribbons.length > 0) tools.rainbow(ribbons, at, { time, box });
  if (coins.length > 0) tools.coins(coins, at, box);
}

/** Prépare le rendu dans ce canevas ; `null` si la carte graphique ne le permet pas. */
function createExplorerPainter(canvas: HTMLCanvasElement): ExplorerPainter | null {
  const density = Math.min(2, window.devicePixelRatio || 1);
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
  const tools = gl && createTools(gl);
  if (!gl || !tools) return null;
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  let box = 0;
  let gear = 0;
  /** En place ou rentrés, leurs points ne dépendent pas de la sphère : on peut changer de points de départ sans saut. */
  const reseed = (next: ExplorerFrame) => {
    if ((gear === 0 && next.gear > 0) || (gear === 1 && next.gear < 1)) {
      tools.thruster.left.seed(next.spin);
      tools.thruster.right.seed(next.spin);
    }
    gear = next.gear;
  };
  /** Le calque ne s'agrandit que le temps du canon ou d'une panne. */
  const fit = (side: number) => {
    if (side === box) return;
    box = side;
    canvas.width = canvas.height = Math.round(side * density);
    canvas.style.width = canvas.style.height = `${side}px`;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  return {
    draw: (frame) => {
      fit(boxFor(frame));
      reseed(frame);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const body = rotation(frame.pitch, 0, -frame.roll);
      const thrusters = thrustersToDraw(frame, body);
      // Tant que son corps n'est pas lu, la sphère reste.
      const human = tools.human.ready() ? frame.human : null;
      // Derrière lui : sa sphère reste nette.
      drawAir(tools, frame, box);
      pose(gl, tools.flame, body, box);
      drawFlames(gl, tools, frame, thrusters);
      pose(gl, tools.shell, body, box);
      if (frame.arm.k > 0) drawCannon(gl, tools, frame, density);
      drawThrusters(gl, tools, frame, thrusters, density);
      if (frame.jets.some(Boolean)) {
        pose(gl, tools.jet, body, box);
        drawJets(gl, tools, frame, thrusters, density);
      }
      pose(gl, tools.dots, body, box);
      drawDots(gl, tools, human ? frame : { ...frame, human: null }, density);
      if (human) tools.human.draw(human, { time: frame.time, box, density });
      if (frame.shield) tools.shield(frame.shield, { time: frame.time, box, density });
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
