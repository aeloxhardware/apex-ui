// Bobine tombée sur le plateau : un cylindre rigide qui rebondit, bascule, roule et s'immobilise (ADR 0011). Unités libres :
// tout est rapporté au rayon et à la pesanteur, donc la chute a la même allure à toute échelle.
import * as BABYLON from 'babylonjs';

type Vec = BABYLON.Vector3;
const { Vector3, Quaternion } = BABYLON;

export interface SpoolBody {
  position: Vec;
  velocity: Vec;
  /** Vitesse de rotation (rad/s, axes de la scène). */
  spin: Vec;
  turn: BABYLON.Quaternion;
  radius: number;
  /** Demi-largeur, le long de l'axe de la bobine (son axe X). */
  half: number;
}

/** Dessus d'un plateau : rectangle, ou disque quand `round`. */
export interface PlateTop {
  x: number;
  y: number;
  z: number;
  halfW: number;
  halfD: number;
  round: boolean;
}

export interface SpoolWorld {
  gravity: number;
  tops: readonly PlateTop[];
  /** Boîtes englobantes des modèles et des autres bobines. */
  boxes: readonly { min: Vec; max: Vec }[];
}

interface Contact {
  point: Vec;
  normal: Vec;
  depth: number;
}

const SUBSTEP_S = 1 / 240;
const BOUNCE = 0.38;
const FRICTION = 0.45;
/** Freinage au contact (1/s) : la bobine roule, mais finit par s'arrêter sur le plateau. */
const ROLLING_DRAG = 2.2;
const SOLVER_ROUNDS = 6;

export const isOver = (top: PlateTop, x: number, z: number): boolean => {
  const [dx, dz] = [Math.abs(x - top.x), Math.abs(z - top.z)];
  return top.round ? Math.hypot(dx, dz) <= top.halfW : dx <= top.halfW && dz <= top.halfD;
};

const axisOf = (body: SpoolBody): Vec => Vector3.Right().applyRotationQuaternion(body.turn);

/** Composante de `v` perpendiculaire à l'axe `a`, normée ; une perpendiculaire quelconque si `v` suit l'axe. */
function across(v: Vec, a: Vec): Vec {
  const flat = v.subtract(a.scale(Vector3.Dot(v, a)));
  if (flat.length() > 1e-4) return flat.normalize();
  return Vector3.Cross(a, Math.abs(a.x) < 0.9 ? Vector3.Right() : Vector3.Forward()).normalize();
}

/** Trois points de chaque joue, dont le plus bas : posée à plat elle tient dessus, sur la tranche elle roule sans à-coup. */
function rimPoints(body: SpoolBody): Vec[] {
  const axis = axisOf(body);
  const down = across(Vector3.Down(), axis);
  const side = Vector3.Cross(axis, down);
  return [-body.half, body.half].flatMap((h) =>
    [0, 1, 2].map((k) => {
      const angle = (k * 2 * Math.PI) / 3;
      const out = down.scale(Math.cos(angle)).add(side.scale(Math.sin(angle)));
      return body.position.add(axis.scale(h)).add(out.scale(body.radius));
    }),
  );
}

function plateContacts(body: SpoolBody, tops: readonly PlateTop[]): Contact[] {
  const contacts: Contact[] = [];
  for (const point of rimPoints(body)) {
    // Passé sous le plateau de plus d'un rayon, le point ne remonte plus : la bobine est tombée à côté.
    const top = tops.find((t) => point.y < t.y && point.y > t.y - body.radius && isOver(t, point.x, point.z));
    if (top) contacts.push({ point, normal: Vector3.Up(), depth: top.y - point.y });
  }
  return contacts;
}

/** Direction de sortie depuis l'intérieur d'une boîte : la face la plus proche, jamais celle du dessous. */
function wayOut(p: Vec, box: { min: Vec; max: Vec }): { normal: Vec; gap: number } {
  const faces = [
    { normal: Vector3.Up(), gap: p.y - box.max.y },
    { normal: Vector3.Right(), gap: p.x - box.max.x },
    { normal: Vector3.Left(), gap: box.min.x - p.x },
    { normal: Vector3.Forward(), gap: p.z - box.max.z },
    { normal: Vector3.Backward(), gap: box.min.z - p.z },
  ];
  return faces.reduce((best, face) => (face.gap > best.gap ? face : best));
}

/** Contact dans la direction `out` : l'étendue du cylindre de ce côté dépasse la distance qui l'en sépare. */
function contactFrom(body: SpoolBody, out: { normal: Vec; gap: number }): Contact | null {
  const p = body.position;
  const axis = axisOf(body);
  const along = Vector3.Dot(out.normal, axis);
  const around = Math.sqrt(Math.max(0, 1 - along * along));
  const depth = body.radius * around + body.half * Math.abs(along) - out.gap;
  if (depth <= 0) return null;
  // Presque à plat ou sur la tranche, l'appui revient au milieu : sans cela il sauterait d'un bord à l'autre.
  const lean = Math.max(-1, Math.min(1, along / 0.08));
  const rim = across(out.normal, axis).scale(-body.radius * Math.min(1, around / 0.08));
  return { point: p.add(rim).subtract(axis.scale(body.half * lean)), normal: out.normal, depth };
}

const awayFrom = (p: Vec, nearest: Vec): { normal: Vec; gap: number } | null => {
  const gap = Vector3.Distance(p, nearest);
  return gap > 1e-6 ? { normal: p.subtract(nearest).scale(1 / gap), gap } : null;
};

function boxContact(body: SpoolBody, box: { min: Vec; max: Vec }): Contact | null {
  const p = body.position;
  return contactFrom(body, awayFrom(p, Vector3.Clamp(p, box.min, box.max)) ?? wayOut(p, box));
}

/** Point du plateau le plus proche de `p`. */
function nearestOn(top: PlateTop, p: Vec): Vec {
  const [dx, dz] = [p.x - top.x, p.z - top.z];
  if (top.round) {
    const k = Math.min(1, top.halfW / Math.max(1e-6, Math.hypot(dx, dz)));
    return new Vector3(top.x + dx * k, top.y, top.z + dz * k);
  }
  const keep = (v: number, half: number) => Math.max(-half, Math.min(half, v));
  return new Vector3(top.x + keep(dx, top.halfW), top.y, top.z + keep(dz, top.halfD));
}

/** À cheval sur un bord, ses points les plus bas sont dans le vide : c'est le bord du plateau qui la porte ou la fait basculer. */
function edgeContact(body: SpoolBody, top: PlateTop): Contact | null {
  if (body.position.y <= top.y || rimPoints(body).every((p) => isOver(top, p.x, p.z))) return null;
  const out = awayFrom(body.position, nearestOn(top, body.position));
  return out && contactFrom(body, out);
}

function contactsOf(body: SpoolBody, world: SpoolWorld): Contact[] {
  const edges = world.tops.map((top) => edgeContact(body, top));
  const boxes = world.boxes.map((box) => boxContact(body, box));
  return [...plateContacts(body, world.tops), ...[...edges, ...boxes].filter((c) => c !== null)];
}

export const touches = (body: SpoolBody, world: SpoolWorld): boolean => contactsOf(body, world).length > 0;

/** Rotation produite par une impulsion `push` au point `arm` (masse 1, cylindre plein). */
function spinFrom(body: SpoolBody, axis: Vec, arm: Vec, push: Vec): Vec {
  const torque = Vector3.Cross(arm, push);
  const along = axis.scale(Vector3.Dot(torque, axis));
  const inertiaAlong = 0.5 * body.radius ** 2;
  const inertiaAcross = 0.25 * body.radius ** 2 + body.half ** 2 / 3;
  return along.scale(1 / inertiaAlong).add(torque.subtract(along).scale(1 / inertiaAcross));
}

/** Impulsions qui empêchent les points d'appui de s'enfoncer, avec rebond et frottement. */
function solve(body: SpoolBody, contacts: readonly Contact[], gravity: number) {
  const axis = axisOf(body);
  const speedAt = (arm: Vec) => body.velocity.add(Vector3.Cross(body.spin, arm));
  const push = (arm: Vec, impulse: Vec) => {
    body.velocity.addInPlace(impulse);
    body.spin.addInPlace(spinFrom(body, axis, arm, impulse));
  };
  const give = (arm: Vec, dir: Vec) => 1 + Vector3.Dot(dir, Vector3.Cross(spinFrom(body, axis, arm, dir), arm));
  const quiet = 0.6 * Math.sqrt(gravity * body.radius);
  const joints = contacts.map(({ point, normal }) => {
    const arm = point.subtract(body.position);
    const incoming = Vector3.Dot(speedAt(arm), normal);
    return { arm, normal, bounce: incoming < -quiet ? -BOUNCE * incoming : 0, held: 0, give: give(arm, normal) };
  });
  for (let round = 0; round < SOLVER_ROUNDS; round++) {
    for (const joint of joints) {
      const wanted = (joint.bounce - Vector3.Dot(speedAt(joint.arm), joint.normal)) / joint.give;
      const held = Math.max(0, joint.held + wanted);
      push(joint.arm, joint.normal.scale(held - joint.held));
      joint.held = held;
      const speed = speedAt(joint.arm);
      const slide = speed.subtract(joint.normal.scale(Vector3.Dot(speed, joint.normal)));
      const rate = slide.length();
      if (rate < 1e-9) continue;
      const dir = slide.scale(-1 / rate);
      push(joint.arm, dir.scale(Math.min(rate / give(joint.arm, dir), (FRICTION * held) / SOLVER_ROUNDS)));
    }
  }
}

/** Fait tourner la bobine de `spin` pendant `dt`. */
export function turnBody(body: SpoolBody, dt: number) {
  const rate = body.spin.length();
  if (rate < 1e-6) return;
  const step = Quaternion.RotationAxis(body.spin.scale(1 / rate), rate * dt);
  body.turn = step.multiply(body.turn).normalize();
}

function substep(body: SpoolBody, world: SpoolWorld, dt: number): boolean {
  body.velocity.y -= world.gravity * dt;
  const contacts = contactsOf(body, world);
  if (contacts.length > 0) {
    solve(body, contacts, world.gravity);
    const drag = Math.exp(-ROLLING_DRAG * dt);
    body.velocity.scaleInPlace(drag);
    body.spin.scaleInPlace(drag);
    const deepest = contacts.reduce((a, b) => (b.depth > a.depth ? b : a));
    const slop = 0.004 * body.radius;
    if (deepest.depth > slop) body.position.addInPlace(deepest.normal.scale(0.4 * (deepest.depth - slop)));
  }
  body.position.addInPlace(body.velocity.scale(dt));
  turnBody(body, dt);
  return contacts.length > 0;
}

/** Avance de `dt` secondes ; vrai si la bobine touche quelque chose à la fin. */
export function advanceBody(body: SpoolBody, world: SpoolWorld, dt: number): boolean {
  const steps = Math.max(1, Math.round(dt / SUBSTEP_S));
  let held = false;
  for (let i = 0; i < steps; i++) held = substep(body, world, dt / steps);
  return held;
}

/** Vrai quand le mouvement ne se voit plus. */
export const isStill = (body: SpoolBody, gravity: number): boolean =>
  body.velocity.length() + body.spin.length() * body.radius < 0.09 * Math.sqrt(gravity * body.radius);
