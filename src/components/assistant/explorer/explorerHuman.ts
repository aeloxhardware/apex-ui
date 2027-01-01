/** La vie de l'Assistant devenu humain (ADR 0022) : la métamorphose, puis il bouge, parle, se laisse porter et rentre dans sa bulle. */
import { floorOf } from '@/utils/explorer/engineTrouble';
import { becomeHuman, tossInto } from '@/utils/explorer/human/human';
import { takeoffOf } from '@/utils/explorer/human/humanMoves';
import { LIT_S } from '@/utils/explorer/jettison';
import { CARRY_TALK, FAREWELL, HUMAN_HOME, HUMAN_TALK, LANDED, ON_PLATE } from '@/utils/explorer/human/humanPhrases';
import { createActs } from './explorerHumanActs';
import { embody, humanOf, live, speech, type Next } from './explorerHumanBody';
import { dropFrom, groundFor, leavePlate } from './explorerHumanGround';
import { hush, viewSize, type Stage, type Trip } from './explorerStages';

/** Ses réacteurs se déboîtent et s'en vont (s), puis il grandit. */
const EJECT_S = LIT_S + 0.45;
const GROW_S = 3.4;
/** Il se promène au moins ce temps une fois humain, et jusqu'au double (s). */
const STROLL_S = 90;
/** Il enchaîne sans parler, cette part du temps. */
const SILENT = 0.4;
/** Il s'élance en courant à cette distance de sa bulle ; déjà près, il saute de là, à côté d'elle (px). */
const LEAP_PX = 330;
const BESIDE_PX = 150;
/** Élan pris avant de décoller (s). */
const WINDUP_S = 0.4;
/** Il ne court pas plus longtemps que cela vers sa bulle (s). */
const RUN_S = 6;
/** Il est redevenu sphère à cette part du saut. */
const FOLDED = 0.72;
const MERGE_S = 0.2;

const nextAct = createActs();

/** Dit `text` sur place, puis `next`. */
export function humanSays(trip: Trip, text: string, next: Next = stroll): Stage {
  const words = speech(trip, text);
  const mood = Math.random() < 0.2 ? 'laugh' : 'talk';
  const stage: Stage = (dt) => {
    const done = words.step(dt);
    live(trip, dt, { mood: words.isTalking() ? mood : 'idle' });
    return done ? next(trip) : stage;
  };
  return stage;
}

/** Il bouge, dit ce qui lui passe par la tête, et recommence tant qu'il lui reste du temps. */
export function stroll(trip: Trip): Stage | null {
  if (trip.left <= 0) return humanSays(trip, trip.talk(HUMAN_HOME), humanHome);
  return nextAct(trip, (after) =>
    landed(after, () =>
      Math.random() < SILENT
        ? stroll(after)
        : humanSays(after, after.talk(after.body.spool && Math.random() < 0.6 ? CARRY_TALK : HUMAN_TALK)),
    ),
  );
}

/** Attend d'avoir les pieds au sol, puis `next`. */
function landed(trip: Trip, next: Next): Stage | null {
  const stage: Stage = (dt) => {
    live(trip, dt, {});
    const human = humanOf(trip);
    return human.isDown() && human.grown() >= 1 ? next(trip) : stage;
  };
  return stage;
}

/** Rentre : il court vers sa bulle, saute, redevient une sphère en l'air et retombe dedans. */
export function humanHome(trip: Trip): Stage {
  hush(trip);
  trip.homing = true;
  let age = 0;
  const stage: Stage = (dt) => {
    const home = trip.hand.home();
    if (!home) return null;
    age += dt;
    const human = humanOf(trip);
    const gap = home.x - human.at().x;
    const isLate = age > RUN_S && human.isDown();
    if (human.isRunning() && Math.abs(gap) < LEAP_PX) return diveHome(trip, 'leap', Math.sign(gap) || 1);
    const arrived = live(trip, dt, { goal: home.x + (gap > 0 ? -BESIDE_PX : BESIDE_PX), run: true });
    return arrived || isLate ? diveHome(trip, 'jump', Math.sign(gap) || 1) : stage;
  };
  return stage;
}

/** Le plongeon dans la bulle : il décolle haut et à plat, comme d'une falaise, sa chute est celle d'un corps lancé, et la sphère est faite avant d'y tomber. */
function diveHome(trip: Trip, by: 'leap' | 'jump', side: number): Stage {
  const { body, hand } = trip;
  const human = humanOf(trip);
  human.start(by, side, Math.max(0, takeoffOf(by) - WINDUP_S));
  let age = 0;
  let toss: ReturnType<typeof tossInto> | null = null;
  let settle: ReturnType<typeof body.homing> | null = null;
  const stage: Stage = (dt) => {
    const home = hand.home();
    if (!home) return null;
    if (!toss || !settle) {
      embody(trip, dt, (_, ground) => human.perform(dt, ground));
      if (!human.hasLeapt()) return stage;
      leavePlate();
      toss = tossInto(body.at(), home);
      settle = body.homing(toss.seconds);
    }
    age += dt;
    settle(home, age); // la sphère se tourne comme celle de la bulle
    body.put(toss.at(home, age));
    human.grow(-dt / (FOLDED * toss.seconds));
    human.carry(body.at(), dt, 'hang', side);
    hand.merge(Math.min(1, Math.max(0, 1 - (toss.seconds - age) / MERGE_S)));
    return age < toss.seconds ? stage : null;
  };
  return stage;
}

/** Lâché, ou sorti de sa bulle sans personne : il tombe sur ses pieds et réagit. */
export const dropHuman = (trip: Trip, lines: readonly string[] = LANDED): Stage => {
  hush(trip);
  const isPut = dropFrom(humanOf(trip));
  return landed(trip, () => humanSays(trip, trip.talk(isPut ? ON_PLATE : lines))) ?? (() => null);
};

/** Il s'accroche des deux mains à la souris ; `at` : où elle est. */
export function carryHuman(trip: Trip, at: { x: number; y: number }, dt: number) {
  leavePlate();
  embody(trip, dt, (human) => {
    trip.body.hold(human.hungFrom(at, viewSize().height), dt);
    human.carry(trip.body.at(), dt, 'hang');
  });
}

/** Au bas de la fenêtre, aucun réacteur ne repart : il les coupe, les éjecte (`eject`), et des jambes lui poussent. */
export function metamorphose(trip: Trip, eject: (trip: Trip) => void): Stage {
  const { body } = trip;
  becomeHuman();
  eject(trip);
  trip.left = Math.max(trip.left, STROLL_S * (1 + Math.random()));
  const words = speech(trip, FAREWELL);
  trip.falling = true;
  let age = 0;
  const stage: Stage = (dt) => {
    age += dt;
    const read = words.step(dt);
    if (age < EJECT_S) {
      body.trouble = { rebuild: false, stages: [null, null], power: [0, 0], list: 0 };
      body.sink({ x: body.at().x, y: floorOf(viewSize().height) }, dt, false);
      return stage;
    }
    body.trouble = null;
    const human = humanOf(trip);
    human.grow(dt / GROW_S);
    human.live(dt, groundFor(human), {});
    body.put(human.at());
    return read && human.isDown() && human.grown() >= 1 ? humanSays(trip, trip.talk(HUMAN_TALK)) : stage;
  };
  return stage;
}
