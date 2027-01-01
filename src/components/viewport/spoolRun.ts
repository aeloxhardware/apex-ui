// Une bobine dans la vue 3D, étape par étape : elle suit la trajectoire dessinée par l'AMS, tombe et roule sur le plateau,
// reste 3 s immobile, puis rétrécit sous une pluie d'étincelles. Chaque étape rend la suivante, ou `null` quand c'est fini.
import * as BABYLON from 'babylonjs';
import { emitApex } from '@/events/apexEvents';
import { tossAt, tossSpin, type FlyingSpool } from '@/utils/spoolToss';
import type { Approach, SpoolLens } from './spoolApproach';
import { advanceBody, isStill, touches, turnBody, type SpoolBody, type SpoolWorld } from './spoolBody';
import { burstSparks } from './spoolSparks';
import { worldKey } from './spoolWorld';

const { Vector3, Quaternion } = BABYLON;

const REST_MS = 3000;
/** Immobile depuis aussi longtemps, elle est posée. */
const SETTLE_S = 0.25;
/** Au-delà, une bobine qui oscille encore est tenue pour posée. */
const MAX_ROLL_S = 14;
const FALL_S = 1.2;
const VANISH_S = 0.75;

type Stage = (dt: number) => Stage | null;

export interface SpoolRun {
  spool: FlyingSpool;
  mesh: BABYLON.Mesh;
  body: SpoolBody;
  stage: Stage;
  /** Faux dès qu'elle disparaît : on ne la reprend plus. */
  holdable: boolean;
  /** Posée, immobile. */
  rests: boolean;
  /** L'Assistant devenu humain vient la chercher : elle l'attend jusque-là (`performance.now()`). */
  claimedUntil: number;
  /** Coupe ce qui lui survivrait (étincelles) quand on l'enlève d'un coup. */
  release: () => void;
}

export interface RunInput {
  spool: FlyingSpool;
  mesh: BABYLON.Mesh;
  lens: SpoolLens;
  approach: Approach;
  /** Instants du vol (s) : relais du dessin 2D, puis impact. */
  takeOver: number;
  landing: number;
  world: () => SpoolWorld;
  /** Où la caméra montre ce point dans la fenêtre, et si rien ne l'y cache ; `null` derrière elle. */
  seenAt: (p: BABYLON.Vector3) => { x: number; y: number; shown: boolean } | null;
}

const show = (run: SpoolRun, scale: number) => {
  const { mesh, body } = run;
  mesh.position.copyFrom(body.position);
  mesh.rotationQuaternion = body.turn;
  mesh.scaling.setAll(body.radius * scale);
};

const gone = (run: SpoolRun, fell: { x: number; y: number } | null) => {
  emitApex('apex-spool-gone', { id: run.spool.id, fell });
  return null;
};

/** Disparition : elle enfle à peine, se replie en tournant, et les étincelles prennent sa place. */
function vanishing(run: SpoolRun, input: RunInput, floor: number): Stage {
  const { body, mesh, spool } = run;
  let age = 0;
  let scale = 1;
  const sparks = burstSparks(mesh.getScene(), {
    center: body.position,
    reach: () => 0.9 * body.radius * scale,
    radius: body.radius,
    gravity: input.approach.gravity,
    floor,
    color: spool.color,
  });
  run.holdable = run.rests = false;
  run.release = () => sparks.stop();
  body.velocity.setAll(0);
  const stage: Stage = (dt) => {
    age += dt;
    const k = Math.min(1, age / VANISH_S);
    scale = k < 0.18 ? 1 + 0.08 * Math.sin((k / 0.18) * (Math.PI / 2)) : 1.08 * (1 - ((k - 0.18) / 0.82) ** 2);
    body.spin.set(0, 14 * k, 0);
    turnBody(body, dt);
    show(run, Math.max(1e-3, scale));
    return k < 1 ? stage : gone(run, null);
  };
  return stage;
}

/** Posée : elle ne bouge plus, sauf si le plateau ou un modèle bouge sous elle. */
function resting(run: SpoolRun, input: RunInput): Stage {
  const laid = worldKey(input.world());
  run.rests = true;
  const since = performance.now(); // à l'horloge : une vue ralentie n'allonge pas l'attente
  const stage: Stage = () => {
    const world = input.world();
    if (worldKey(world) !== laid) return rolling(run, input);
    const now = performance.now();
    if (now - since < REST_MS || now < run.claimedUntil) return stage;
    const under = world.tops.map((t) => t.y).filter((y) => y <= run.body.position.y);
    return vanishing(run, input, under.length > 0 ? Math.max(...under) : run.body.position.y - run.body.radius);
  };
  return stage;
}

/** Hors du plateau, elle tombe sans fin : elle explose en quittant la vue, ou au bout d'un instant. */
function falling(run: SpoolRun, input: RunInput): Stage {
  let age = 0;
  let last: { x: number; y: number } = run.spool;
  const stage: Stage = (dt) => {
    age += dt;
    advanceBody(run.body, input.world(), dt);
    show(run, 1);
    const seen = input.seenAt(run.body.position);
    if (seen) last = seen;
    return seen?.shown && age < FALL_S ? stage : gone(run, { x: last.x, y: last.y });
  };
  return stage;
}

function rolling(run: SpoolRun, input: RunInput): Stage {
  const { body } = run;
  let age = 0;
  let still = 0;
  run.rests = false;
  const stage: Stage = (dt) => {
    const world = input.world();
    age += dt;
    const held = advanceBody(body, world, dt);
    show(run, 1);
    if (body.position.y < Math.min(...world.tops.map((t) => t.y)) - body.radius) return falling(run, input);
    still = held && isStill(body, world.gravity) ? still + dt : 0;
    return still >= SETTLE_S || (held && age > MAX_ROLL_S) ? resting(run, input) : stage;
  };
  return stage;
}

/** Part gardée, à l'impact, de l'élan vers la caméra. */
const KEPT_TOWARDS_US = 0.25;

/**
 * Élan au moment où elle touche le plateau. Descendre à l'écran, c'est aussi avancer vers la caméra : gardé entier, cet élan que
 * la main n'a pas donné ferait rouler hors du plateau une bobine simplement lâchée. Le côté, lui, vient bien du lancer.
 */
export function impactVelocity(v: BABYLON.Vector3, facing: BABYLON.Quaternion): BABYLON.Vector3 {
  const right = Vector3.Right().applyRotationQuaternion(facing);
  const sideways = right.scale(v.x * right.x + v.z * right.z);
  const towards = new Vector3(v.x, 0, v.z).subtract(sideways);
  return new Vector3(sideways.x, v.y, sideways.z).add(towards.scale(KEPT_TOWARDS_US));
}

/** Suite du vol 2D, même horloge et même trajectoire à l'écran, jusqu'au premier contact. */
function approaching(run: SpoolRun, input: RunInput): Stage {
  const { spool, approach, lens, takeOver, landing } = input;
  const { body, mesh } = run;
  const rate = tossSpin(spool);
  const roll = (t: number) => lens.facing.multiply(Quaternion.RotationAxis(Vector3.Forward(), -rate * t));
  const share = (t: number) => Math.min(1, Math.max(0, (t - takeOver) / Math.max(1e-3, landing - takeOver)));
  const placeAt = (t: number) => {
    const p = tossAt(spool, t);
    return approach.place(p.x, p.y, share(t));
  };
  const stage: Stage = () => {
    const now = (performance.now() - spool.start) / 1000;
    if (now < takeOver) return stage;
    mesh.setEnabled(true);
    const t = Math.min(now, landing);
    const k = share(t);
    body.position.copyFrom(placeAt(t));
    body.turn = roll(t);
    show(run, approach.startScale + (1 - approach.startScale) * k * k * (3 - 2 * k));
    if (now < landing && !touches(body, input.world())) return stage;
    body.velocity = impactVelocity(body.position.subtract(placeAt(t - 0.02)).scale(1 / 0.02), lens.facing);
    body.spin = Vector3.Forward().scale(-rate).applyRotationQuaternion(lens.facing);
    return rolling(run, input);
  };
  return stage;
}

export function startRun(input: RunInput): SpoolRun {
  const { approach, lens, mesh, spool } = input;
  mesh.setEnabled(false);
  const zero = () => Vector3.Zero();
  const { radius, half } = approach;
  const body: SpoolBody = { position: zero(), velocity: zero(), spin: zero(), turn: lens.facing.clone(), radius, half };
  const run: SpoolRun = { spool, mesh, body, stage: () => null, holdable: true, rests: false, claimedUntil: 0, release: () => undefined };
  run.stage = approaching(run, input);
  return run;
}
