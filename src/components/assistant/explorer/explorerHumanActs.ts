/** Ce que fait l'Assistant devenu humain entre deux phrases (ADR 0022) : marcher, courir, sauter, faire la roue, s'accrocher au plateau. */
import { HUMAN_PX, travelOf } from '@/utils/explorer/human/human';
import type { MoveName } from '@/utils/explorer/human/humanMoves';
import { HANGING, SITTING } from '@/utils/explorer/human/humanPhrases';
import { plateOutline, type Point } from '@/utils/explorer/human/plateGround';
import { embody, humanOf, pick, speech, travel, type Next } from './explorerHumanBody';
import { groundFor, leavePlate, seePlate } from './explorerHumanGround';
import { viewSize, type Stage, type Trip } from './explorerStages';

type Hold = 'hang' | 'sit';

/** Distance des bords (px). */
const EDGE_PX = 90;
const WORTH_PX = 150;
/** Course d'élan, puis longueur du plongeon (px). */
const RUN_UP_PX = 240;
const PLUNGE_PX = 400;
/** Il reste accroché ou assis au moins ce temps après sa phrase (s). */
const STAY_S = 1.5;
/** Hauteur d'une prise au-dessus du bas de la fenêtre, en part de sa taille : pendu, ses pieds ne touchent pas ; assis, ses jambes tiennent. */
const HEIGHTS = { hang: [1.24, 2.3], sit: [0.33, 0.95] } as const;
/** Sous le haut de la fenêtre (px), et pente au plus d'un bord qui se tient. */
const TOP_PX = 70;
const SLOPE = 0.35;

const outlineNow = (): readonly Point[] => {
  const plate = seePlate();
  return plate ? plateOutline(plate) : [];
};

/** Ce point du bord du plateau est-il une bonne prise ? */
function isHold(outline: readonly Point[], i: number, by: Hold): boolean {
  const n = outline.length;
  const [a, p, b] = [outline[(i + n - 1) % n], outline[i], outline[(i + 1) % n]];
  if (!a || !p || !b) return false;
  const { width, height } = viewSize();
  const [low, high] = HEIGHTS[by];
  const up = (height - p.y) / HUMAN_PX;
  const flat = Math.abs(b.y - a.y) < SLOPE * Math.abs(b.x - a.x);
  return flat && up > low && up < high && p.y > TOP_PX && p.x > EDGE_PX && p.x < width - EDGE_PX;
}

/** Une prise au hasard sur le bord du plateau : le plus haut pour se pendre, le plus bas pour s'asseoir. */
function findHold(by: Hold): number | null {
  const outline = outlineNow();
  const holds = outline.map((p, i) => ({ ...p, i })).filter(({ i }) => isHold(outline, i, by));
  const best = by === 'hang' ? Math.min(...holds.map((p) => p.y)) : Math.max(...holds.map((p) => p.y));
  return pick(holds.filter((p) => Math.abs(p.y - best) < 40))?.i ?? null;
}

/** Bondit sur la prise `i`, y parle, puis lâche ; si la vue tourne et la lui retire, il tombe. */
function holdOn(trip: Trip, i: number, by: Hold, next: Next): Stage {
  let words: ReturnType<typeof speech> | null = null;
  let quiet = 0;
  /** La prise, tant qu'elle tient et qu'il veut y rester. */
  const grip = () => {
    const outline = outlineNow();
    return quiet <= STAY_S && isHold(outline, i, by) ? outline[i] : undefined;
  };
  const stage: Stage = (dt) => {
    if (words?.step(dt)) quiet += dt;
    const hold = grip();
    if (!hold) {
      humanOf(trip).release(by === 'sit' ? 20 : 0);
      trip.hand.say(null);
      return next(trip);
    }
    if (humanOf(trip).isHeld()) leavePlate();
    const on = embody(trip, dt, (human, ground) => human.cling(dt, ground, hold, by));
    if (on) words ??= speech(trip, trip.talk(by === 'hang' ? HANGING : SITTING));
    return stage;
  };
  return stage;
}

function clingToPlate(trip: Trip, by: Hold, next: Next): Stage | null {
  const i = findHold(by);
  const spot = i === null ? undefined : outlineNow()[i];
  if (i === null || !spot) return null;
  return travel(trip, { goal: spot.x, run: true }, () => holdOn(trip, i, by, next));
}

/** Une figure, vers le côté où il a la place ; rien s'il ne l'a pas. */
function figure(trip: Trip, name: MoveName, next: Next, then?: MoveName): Stage | null {
  const { left: from, right: to } = groundFor(humanOf(trip));
  const { x } = trip.body.at();
  const side = x < (from + to) / 2 ? 1 : -1;
  const room = side > 0 ? to - x : x - from;
  if (travelOf(name) + (then ? travelOf(then) : 0) > room) return null;
  humanOf(trip).start(name, side);
  let left = then;
  const stage: Stage = (dt) => {
    if (!embody(trip, dt, (human, ground) => human.perform(dt, ground))) return stage;
    if (!left) return next(trip);
    humanOf(trip).start(left, side);
    left = undefined;
    return stage;
  };
  return stage;
}

/** Il court, s'élance haut et à plat comme d'une falaise, et se reçoit plus loin ; il lui faut de la place. */
function plunge(trip: Trip, next: Next): Stage | null {
  const human = humanOf(trip);
  const { left, right } = groundFor(human);
  const { x, y } = human.at();
  const side = x < (left + right) / 2 ? 1 : -1;
  if ((side > 0 ? right - x : x - left) < RUN_UP_PX + PLUNGE_PX) return null;
  const up = Math.max(0.3 * HUMAN_PX, Math.min(0.85 * HUMAN_PX, y - 0.55 * HUMAN_PX));
  const goal = side > 0 ? right : left;
  let hasJumped = false;
  const stage: Stage = (dt) => {
    if (!hasJumped && Math.abs(human.at().x - x) > RUN_UP_PX) {
      human.plunge(side, PLUNGE_PX, up);
      hasJumped = true;
    }
    embody(trip, dt, (_, ground) => human.live(dt, ground, hasJumped ? {} : { goal, run: true }));
    return hasJumped && human.isDown() ? next(trip) : stage;
  };
  return stage;
}

function wander(trip: Trip, run: boolean, next: Next): Stage | null {
  const { left, right } = groundFor(humanOf(trip));
  const { x } = trip.body.at();
  const spots = [0.02, 0.18, 0.34, 0.5, 0.66, 0.82, 0.98]
    .map((k) => left + k * (right - left))
    .filter((spot) => Math.abs(spot - x) > (run ? 3 : 0.7) * WORTH_PX);
  const goal = pick(spots);
  return goal === undefined ? null : travel(trip, { goal, run }, next);
}

const ACTS = {
  walk: (trip, next) => wander(trip, false, next),
  run: (trip, next) => wander(trip, true, next),
  jump: (trip, next) => figure(trip, 'jump', next),
  spin: (trip, next) => figure(trip, 'spin', next),
  leap: (trip, next) => figure(trip, 'leap', next, 'stop'),
  plunge,
  cartwheel: (trip, next) => figure(trip, 'cartwheel', next),
  flip: (trip, next) => figure(trip, 'flip', next),
  hang: (trip, next) => clingToPlate(trip, 'hang', next),
  sit: (trip, next) => clingToPlate(trip, 'sit', next),
} satisfies Record<string, (trip: Trip, next: Next) => Stage | null>;
type Act = keyof typeof ACTS;

/** Ce qui revient le plus souvent : plonger en pleine course et s'accrocher au plateau. */
const BAG: readonly Act[] = [
  'walk',
  'run',
  'jump',
  'spin',
  'leap',
  'plunge',
  'plunge',
  'cartwheel',
  'flip',
  'hang',
  'hang',
  'hang',
  'sit',
  'sit',
];

/** Une bobine dans les bras, ni roue ni salto. */
const LADEN: readonly Act[] = ['walk', 'walk', 'run', 'jump'];

/** Ce qu'il fait ensuite, jamais deux fois de suite la même chose ; faute de place, il se promène. */
export function createActs() {
  let last: Act | null = null;
  return (trip: Trip, next: Next): Stage | null => {
    for (let tries = 0; tries < 6; tries++) {
      const act = pick((trip.body.spool ? LADEN : BAG).filter((name) => name !== last)) ?? 'walk';
      const stage = ACTS[act](trip, next);
      if (!stage) continue;
      last = act;
      return stage;
    }
    return wander(trip, false, next) ?? next(trip);
  };
}
