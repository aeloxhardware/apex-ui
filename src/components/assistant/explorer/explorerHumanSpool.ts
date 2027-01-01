/**
 * L'Assistant devenu humain et les bobines (ADR 0022) : il tend les mains vers celle qu'on lui présente, attrape celle qu'on lui lance, va
 * ramasser celle qui est tombée sur le plateau, la porte, puis la rend à l'AMS. On peut la lui reprendre à tout moment.
 */
import { emitApex, onApex, type HeldSpool, type PlateSpool } from '@/events/apexEvents';
import { HUMAN_PX, isHuman } from '@/utils/explorer/human/human';
import { GIVEN_BACK, OFFERED, PICKED_SPOOL, SPOOL_CAUGHT, TAKEN_BACK, WITHHELD } from '@/utils/explorer/human/humanPhrases';
import { catchTime, handsTo, pickingAt, REACH_PX } from '@/utils/explorer/human/spoolCatch';
import { leaveTime, tossAt, type FlyingSpool } from '@/utils/spoolToss';
import { humanSays, stroll } from './explorerHuman';
import { embody, humanOf, live, speech } from './explorerHumanBody';
import { groundFor } from './explorerHumanGround';
import { hush, viewSize, type Stage, type Trip } from './explorerStages';

/** Il s'intéresse à la bobine qu'on tient à cette distance, la suit jusqu'à celle-là, et tend les mains à partir de la dernière (px). */
const [CURIOUS_PX, FOLLOW_PX, EAGER_PX] = [430, 640, 260];
/** En la suivant, il s'arrête à côté d'elle (px). */
const BESIDE_PX = 60;
/** Ses mains montent vers une bobine en vol en ce temps (s). */
const HANDS_S = 0.16;
/** Il la garde ce temps, et jusqu'à deux fois plus (s). */
const KEEP_S = 11;
/** Accroupi, ses mains partent vers elle, puis se referment dessus (s, dans la capture) ; debout, il ne lui faut que cela (s). */
const CROUCH_S = [0.45, 1.15] as const;
const STAND_S = 0.4;
const PROBE_S = 0.4;
const FETCH_S = 9;
/** Il la rend : il descend les mains, puis les lance vers le haut (s). */
const [DIP_S, FLING_S] = [0.28, 0.15];

const ease = (k: number) => ((s) => s * s * (3 - 2 * s))(Math.min(1, Math.max(0, k)));
const sideOf = (trip: Trip, x: number) => Math.sign(trip.body.at().x - x) || 1;

/** La bobine qu'on tient : il s'en approche, la regarde, tend les mains ; `held` : où elle est, ou `null`. */
function beg(trip: Trip, held: () => HeldSpool | null): Stage {
  const words = speech(trip, trip.talk(OFFERED));
  let eager = 0;
  const stage: Stage = (dt) => {
    const spool = held();
    words.step(dt);
    if (!spool || handsTo(trip.body.at(), spool) > FOLLOW_PX) {
      return spool === null && eager > 0.6 ? humanSays(trip, trip.talk(WITHHELD)) : (hush(trip), stroll(trip));
    }
    const far = handsTo(trip.body.at(), spool);
    eager = ease((EAGER_PX - far) / (EAGER_PX - REACH_PX));
    if (eager > 0) humanOf(trip).clasp(spool, spool.width / 2, 0.92 * eager);
    const gap = spool.x - trip.body.at().x;
    const goal = Math.abs(gap) > 2 * BESIDE_PX ? { goal: spool.x - Math.sign(gap) * BESIDE_PX } : {};
    live(trip, dt, { ...goal, look: gap / 200 });
    return stage;
  };
  return stage;
}

/** Va chercher la bobine posée sur le plateau et la prend à deux mains, accroupi ou les bras tendus ; `onTaken` : il l'a. */
function fetch(trip: Trip, spool: PlateSpool, onTaken: (spool: { id: string; width: number }) => void): Stage {
  hush(trip);
  trip.body.landing = true;
  let [age, picking] = [0, -1];
  let how: ReturnType<typeof pickingAt> = null;
  const pick = (dt: number, seen: { x: number; y: number; width: number }): boolean => {
    picking += dt;
    const [from, to] = how === 'crouch' ? CROUCH_S : [0, STAND_S];
    humanOf(trip).clasp(seen, seen.width / 2, ease((picking - from) / (to - from)));
    if (how === 'crouch') embody(trip, dt, (human, ground) => human.perform(dt, ground));
    else live(trip, dt, { look: (seen.x - trip.body.at().x) / 200 });
    return picking >= to;
  };
  const approach = (dt: number, x: number, y: number) => {
    const side = sideOf(trip, x);
    if (!live(trip, dt, { goal: x + side * BESIDE_PX, run: true })) return;
    how = pickingAt(groundFor(humanOf(trip)).floor - y, HUMAN_PX);
    if (how === 'crouch') humanOf(trip).start('pickup', -side);
    picking = 0;
  };
  const stage: Stage = (dt) => {
    age += dt;
    spool.claim();
    const seen = spool.at();
    if (!seen || age > FETCH_S) return stroll(trip);
    if (picking < 0) {
      approach(dt, seen.x, seen.y);
      return picking >= 0 && !how ? stroll(trip) : stage;
    }
    if (!pick(dt, seen)) return stage;
    if (!spool.take()) return stroll(trip);
    onTaken({ id: spool.id, width: seen.width });
    return how === 'crouch' ? rise(trip) : humanSays(trip, trip.talk(PICKED_SPOOL));
  };
  return stage;
}

/** Il se relève avec elle, puis le commente. */
function rise(trip: Trip): Stage {
  const stage: Stage = (dt) =>
    embody(trip, dt, (human, ground) => human.perform(dt, ground)) ? humanSays(trip, trip.talk(PICKED_SPOOL)) : stage;
  return stage;
}

/** Il va sous l'AMS et la lui relance ; `letGo` : elle quitte ses mains. */
function giveBack(trip: Trip, half: number, letGo: () => void): Stage {
  hush(trip);
  trip.body.landing = true;
  const box = document.querySelector('[data-ams-box]')?.getBoundingClientRect();
  const { x: from } = trip.body.at();
  const goal = box && box.width > 0 ? box.left + box.width / 2 : from;
  let [age, thrown] = [0, -1];
  const stage: Stage = (dt) => {
    age += dt;
    if (thrown < 0) {
      if (live(trip, dt, { goal }) || age > FETCH_S) thrown = 0;
      return stage;
    }
    thrown += dt;
    const { x, y } = trip.body.at();
    const up = ease((thrown - DIP_S) / FLING_S);
    const dip = ease(thrown / DIP_S);
    humanOf(trip).clasp({ x, y: y + 0.17 * HUMAN_PX * dip - 0.58 * HUMAN_PX * up }, half, 1);
    live(trip, dt, {});
    if (thrown < DIP_S + FLING_S) return stage;
    letGo();
    return humanSays(trip, trip.talk(GIVEN_BACK));
  };
  return stage;
}

/** Ne fait rien d'autre que l'attendre, les mains en avant. */
const brace = (trip: Trip, x: number): Stage => {
  const stage: Stage = (dt) => {
    live(trip, dt, { look: (x - trip.body.at().x) / 200 });
    return stage;
  };
  return stage;
};

/** La bobine posée sur le plateau qu'il peut atteindre d'où il marche. */
function findOnPlate(trip: Trip): PlateSpool | null {
  let found: PlateSpool | null = null;
  const ground = groundFor(humanOf(trip));
  emitApex('apex-spools-on-plate', {
    reply: (spool) => {
      const at = spool.at();
      if (at && at.x > ground.left && at.x < ground.right && pickingAt(ground.floor - at.y, HUMAN_PX)) found = spool;
    },
  });
  return found;
}

/** Ce qu'il a dans les mains, et le bus qui le dit à l'AMS. */
function createLoad({ body }: Trip) {
  let load: { id: string; half: number; left: number } | null = null;
  const tell = (isDone: boolean) => {
    const at = body.human?.claspAt();
    if (!load || !at) return;
    const { x, y, vx } = body.at();
    emitApex('apex-spool-carried', { id: load.id, x: x + at.x, y: y + at.y, tilt: 0.2 * Math.tanh(vx / 900), isDone });
  };
  const set = (next: typeof load) => {
    load = next;
    body.spool = next !== null;
  };
  return {
    now: () => load,
    take: ({ id, width }: { id: string; width: number }) => set({ id, half: width / 2, left: KEEP_S * (1 + Math.random()) }),
    /** On la lui a reprise. */
    lose: () => set(null),
    /** Elle repart dans l'AMS. */
    letGo: () => {
      tell(true);
      set(null);
    },
    step: (dt: number) => {
      if (!load) return;
      load.left -= dt;
      body.human?.clasp(null, load.half, 1);
    },
    tell: () => tell(false),
  };
}

/** Celle qui lui arrive en vol : il la suit des mains, et referme les bras dessus. */
function createCatch({ body }: Trip, onCaught: (toss: FlyingSpool) => void) {
  let flying: { toss: FlyingSpool; at: number } | null = null;
  return {
    isOn: () => flying !== null,
    start: (toss: FlyingSpool, at: number) => void (flying = { toss, at }),
    drop: () => void (flying = null),
    step: () => {
      if (!flying) return;
      const { toss, at } = flying;
      const t = (performance.now() - toss.start) / 1000;
      body.human?.clasp(tossAt(toss, Math.min(t, at)), toss.width / 2, ease(t / Math.min(HANDS_S, Math.max(0.01, at))));
      if (t < at) return;
      flying = null;
      onCaught(toss);
    },
  };
}

export function watchHands(trip: Trip) {
  const { body } = trip;
  const load = createLoad(trip);
  const flying = createCatch(trip, (toss) => {
    load.take(toss);
    next = humanSays(trip, trip.talk(SPOOL_CAUGHT));
  });
  let held: HeldSpool | null = null;
  let next: Stage | null = null;
  let [clock, isWatching] = [0, false];

  const isFree = () => isHuman() && !trip.homing && !trip.falling && !body.shield && body.human?.grown() === 1;
  const isCalm = () => isFree() && body.human?.isCalm() === true;
  const offs = [
    onApex('apex-spool-held', (spool) => {
      held = spool;
      if (!spool) isWatching = false;
      if (!spool || load.now()?.id !== spool.id) return;
      load.lose();
      isWatching = true; // il proteste d'abord
      next = humanSays(trip, trip.talk(TAKEN_BACK));
    }),
  ];
  /** Celle qu'on tient près de lui, une fois par prise. */
  const covet = (): Stage | null => {
    if (!held || isWatching || handsTo(body.at(), held) > CURIOUS_PX) return null;
    isWatching = true;
    return beg(trip, () => held);
  };
  const forage = (): Stage | null => {
    if (clock < PROBE_S) return null;
    const spool = findOnPlate(trip);
    clock = spool ? -FETCH_S : 0; // il y va : inutile d'en chercher une autre en route
    return spool && fetch(trip, spool, load.take);
  };
  /** Il la rend ; dérangé en chemin, il y repensera plus tard. */
  const tidyUp = (mine: { half: number; left: number }): Stage => {
    mine.left = KEEP_S;
    return giveBack(trip, mine.half, load.letGo);
  };
  /** Ce que lui inspirent les bobines autour de lui, quand rien ne l'occupe. */
  const notice = (dt: number): Stage | null => {
    clock += dt;
    if (!isCalm() || flying.isOn()) return null;
    const mine = load.now();
    if (mine) return mine.left < 0 ? tidyUp(mine) : null;
    return held ? covet() : forage();
  };
  return {
    stop: () => {
      load.letGo();
      offs.forEach((off) => off());
    },
    /** Une bobine lancée : vrai s'il l'attrape. */
    catches: (toss: FlyingSpool, take: (at: number) => void): boolean => {
      if (!isFree() || load.now() || flying.isOn() || !(body.human?.isDown() ?? false)) return false;
      const at = catchTime(toss, body.at(), leaveTime(toss, viewSize()));
      if (at === null) return false;
      flying.start(toss, at);
      hush(trip);
      next = brace(trip, toss.x);
      take(at);
      return true;
    },
    step: (dt: number, isTaken: boolean): Stage | null => {
      if (load.now() && (isTaken || trip.homing)) load.letGo();
      if (isTaken) {
        flying.drop();
        next = null;
      }
      load.step(dt);
      flying.step();
      const stage = next ?? (isTaken ? null : notice(dt));
      next = null;
      return stage;
    },
    tell: load.tell,
  };
}
