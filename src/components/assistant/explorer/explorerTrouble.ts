/** Panne de propulseur en plein vol (ADR 0020) : joue le scénario écrit par `utils/explorer/engineTrouble.ts`. */
import {
  createWear,
  DYING_S,
  dyingAt,
  floorOf,
  heightAt,
  IN_SMOKE,
  GULP_S,
  isWild,
  listAt,
  plotOf,
  powerAt,
  RAINBOW_S,
  rescueBeats,
  restAfter,
  smoky,
  stageAt,
  swayAside,
  wildAt,
  type Beat,
  type Fault,
  type Plot,
} from '@/utils/explorer/engineTrouble';
import { COIN_RISK } from '@/utils/explorer/coinShower';
import { TEARDOWN_S } from '@/utils/explorer/engineTeardown';
import { isHuman } from '@/utils/explorer/human/human';
import { insideView } from '@/utils/explorer/explorerFlight';
import { readingSeconds } from '@/utils/explorer/explorerMind';
import { TREASURE, TROUBLE_TALK } from '@/utils/explorer/troublePhrases';
import type { Stir } from '@/utils/pointerStir';
import { TRAIL_S } from './explorerBody';
import { ORB_RADIUS } from './explorerShape';
import { metamorphose } from './explorerHuman';
import { ejectEngines } from './explorerHumanGuard';
import { flee } from './explorerFlee';
import { smokeAround } from './explorerPlaces';
import { goHome, hush, viewSize, wander, type Stage, type Trip } from './explorerStages';

/** Distance des propulseurs au centre (px). */
const ASIDE_PX = 51;
const PROBE_S = 0.1;
/** Épaisseur de fumée à partir de laquelle on ne le voit plus. */
const COVERED = 0.5;
/** Il ne sort pas non plus par le haut (px). */
const CEILING_PX = 48;
/** Éventer : agiter la souris à cette distance (px), assez vite (px/s), assez longtemps (s). */
const FAN_PX = 130;
const FAN_SPEED = 350;
const FAN_ENOUGH_S = 0.7;
/** Le canon : temps de sortie, instant du tir en part de la scène, durée du recul (s). */
const CANNON_S = 0.6;
const FIRE_AT = 0.72;
const KICK_S = 0.35;

/** En panne, son élan l'écarte encore de la fumée (s). */
const CARRY_S = 0.6;
/** Le réacteur ouvert à côté de lui reste dans la fenêtre (px). */
const JET_ROOM_PX = 270;
/** Il s'emballe, ou se calme, en ce temps (s). */
const WILD_S = 0.45;
/** Le second propulseur ne clignote pas en même temps que le premier (s). */
const APART_S = 0.22;
/** Il s'emballe quand le propulseur s'éteint, pas avant (part du clignotement). */
const LOSE_IT = 0.6;
/** Le temps de le voir tomber une fois le propulseur éteint (s). */
const AFTER_S = 2.2;

type Point = { x: number; y: number };

const isFanned = (at: Point, wind: Stir | null) =>
  wind !== null && Math.hypot(wind.x - at.x, wind.y - at.y) < FAN_PX && Math.hypot(wind.vx, wind.vy) > FAN_SPEED;

/** Un propulseur mort fume tant qu'il n'est ni démonté, ni en train de repartir. */
const SMOKING: Partial<Record<Beat['act'], 'dead' | 'crank'>> = {
  sink: 'dead',
  hang: 'dead',
  leaf: 'dead',
  cannon: 'dead',
  bounce: 'dead',
  rise: 'dead',
  shake: 'crank',
  crank: 'crank',
};

/** Ce qu'il fait d'un propulseur qui ne lâche pas à cet instant ; `was` : sa force au temps d'avant, 0 s'il vient d'être remonté. */
function stageIn(act: Beat['act'], power: number, was: number | undefined, age: number): 'rainbow' | 'dead' | 'crank' | null {
  if (act === 'rainbow') return was === 0 && age < RAINBOW_S ? 'rainbow' : null;
  return power === 0 ? (SMOKING[act] ?? null) : null;
}

/** Où en sont les deux propulseurs, `age` secondes après le début de ce temps ; `before` : leur force au temps d'avant. */
function enginesAt({ act, power }: Beat, before: readonly number[], age: number, k: number) {
  const of = (i: 0 | 1) => {
    const since = age - i * APART_S;
    const dying = power[i] === 0 && before[i] === 1 && since < DYING_S;
    return dying
      ? { power: dyingAt(since), stage: stageAt(since) }
      : { power: powerAt(act, power[i], k), stage: stageIn(act, power[i], before[i], age) };
  };
  const [left, right] = [of(0), of(1)];
  return { power: [left.power, right.power] as const, stages: [left.stage, right.stage] as const };
}

/** Une relance ratée au bas de la fenêtre laisse le temps de rebondir (s). */
const BOUNCING_S = 3.6;
const shownFor = ({ act, power }: Beat): number => {
  if (act === 'rebuild') return TEARDOWN_S + 0.2;
  if (act === 'rainbow') return RAINBOW_S + 0.8;
  return act === 'crank' && power[0] + power[1] === 0 ? BOUNCING_S : 0;
};

/** Durée d'un temps du scénario : assez pour lire, et pour voir ce qui s'y passe. */
function secondsOf(beat: Beat, before: readonly number[], text: string): number {
  const dies = beat.power.some((p, i) => p === 0 && before[i] === 1);
  return Math.max(readingSeconds(text), shownFor(beat), dies ? DYING_S + AFTER_S : 0);
}

/** Pointé vers le bas ; le recul le fait remonter au temps suivant. */
function cannonFor({ act }: Beat, k: number, seconds: number) {
  if (act !== 'cannon') return null;
  const since = (k - FIRE_AT) * seconds;
  return { angle: 0, size: 1, kick: since > 0 ? 0.45 * Math.max(0, 1 - since / KICK_S) : 0, seconds: CANNON_S };
}

function ending(trip: Trip, after: Plot['after']): Stage {
  if (after === 'human') return metamorphose(trip, ejectEngines);
  if (after === 'resume') {
    hush(trip);
    return wander(trip);
  }
  const power = trip.body.trouble?.power ?? ([1, 1] as const);
  const home = goHome(trip, after === 'revision' ? trip.talk(TROUBLE_TALK.revision) : null);
  // De travers jusqu'à sa bulle, puis droit pour y entrer.
  return after === 'limp' ? limping(trip, home, power) : home;
}

function limping(trip: Trip, home: Stage, power: readonly [number, number]): Stage {
  let next: Stage | null = home;
  const stage: Stage = (dt) => {
    next = next?.(dt) ?? null;
    trip.body.trouble = trip.body.landing ? null : { rebuild: false, stages: [null, null], power, list: 0.6 * listAt('sink', power, 0, 0) };
    return next && stage;
  };
  return stage;
}

const findsGold = (text: string) => text === TREASURE && Math.random() < COIN_RISK;

/** Joue les temps du scénario l'un après l'autre. `wind` : l'air remué par la souris, qui peut le sauver. */
export function breakDown(trip: Trip, fault: Fault, wind: () => Stir | null): Stage {
  const { body, hand } = trip;
  const plot = plotOf(fault);
  const { beats } = plot;
  // Il part de là où son élan l'emporte, sans s'arrêter net, et finit de s'éloigner du nuage.
  const { x, y, vx, vy } = body.at();
  const start = { x: x + vx * TRAIL_S, y: y + vy * TRAIL_S };
  const aside = trip.refuge?.x ?? start.x;
  hush(trip);
  trip.falling = true;
  let [index, age, from, time, fanning] = [-1, 0, 0, 0, 0];
  let [beat, seconds]: [Beat | undefined, number] = [undefined, 0];
  /** Force des propulseurs au temps d'avant, et emballement du moment (0 à 1). */
  let before: readonly [number, number] = [1, 1];
  let [wild, treasure] = [0, false];
  let rescued = fault.kind === 'cough';

  const advance = () => {
    from = beat ? restAfter(beat) : 0;
    before = beat?.power ?? before;
    beat = beats[++index];
    if (!beat) return;
    rescued ||= beat.say === 'rise' || beat.say.startsWith('try-');
    const text = trip.talk(TROUBLE_TALK[beat.say]);
    seconds = secondsOf(beat, before, text);
    treasure = findsGold(text);
    // À l'air libre, il n'a pas de fumée à avaler.
    age = index === 0 && fault.kind === 'failure' && !smoky(fault) ? GULP_S : 0;
    hand.say({ text, offers: [] });
  };
  /** Assez éventé, le scénario change de fin. */
  const fan = (dt: number) => {
    if (rescued || !isFanned(body.at(), wind())) return;
    fanning += dt;
    if (fanning < FAN_ENOUGH_S || !beat) return;
    // La hauteur déjà perdue est gardée : le sauvetage part de là où il est.
    const done = beat.depth;
    beats.splice(index + 1, beats.length, ...rescueBeats('fanned', beat.power, done));
    if (plot.after === 'human') plot.after = 'resume';
    age = seconds;
  };
  const pose = (now: Beat, dt: number) => {
    const k = age / seconds;
    const view = viewSize();
    start.x += (aside - start.x) * (1 - Math.exp(-dt / CARRY_S));
    const raging = isWild(now.act, now.power) && time > LOSE_IT * DYING_S;
    wild += (Number(raging) - wild) * (1 - Math.exp(-dt / WILD_S));
    const mad = wildAt(time, now.power[0] > now.power[1] ? 1 : -1);
    const y = heightAt(start.y, view.height, from, now, k) + wild * mad.y;
    const { x } = insideView(
      { x: start.x + swayAside(now.act, time) + wild * mad.x, y },
      view,
      now.act === 'rebuild' || now.act === 'rise' ? JET_ROOM_PX : undefined,
    );
    // Il ne s'arrête pas au bas de la fenêtre : il y rebondit.
    const floor = floorOf(view.height);
    const kept = y > floor ? floor - 0.7 * (y - floor) : y;
    const loose = now.power[0] + now.power[1] === 0;
    body.sink({ x, y: Math.max(CEILING_PX, kept) }, dt, loose);
    body.trouble = {
      rebuild: now.act === 'rebuild',
      treasure,
      ...enginesAt(now, before, age, k),
      list: listAt(now.act, now.power, time, k) + wild * mad.list,
    };
    body.cannon = cannonFor(now, k, seconds);
    body.look = now.act === 'climb' ? null : { x: body.at().x, y: view.height };
  };
  advance();
  const stage: Stage = (dt) => {
    age += dt;
    time += dt;
    fan(dt);
    if (age >= seconds) advance();
    if (!beat) return ending(trip, plot.after);
    pose(beat, dt);
    return stage;
  };
  return stage;
}

/** Plus rien ne dépasse du nuage : ni ses propulseurs, ni le haut, ni le bas de sa sphère. */
const isCovered = ({ x, y }: Point, thrusters: readonly number[]) =>
  Math.min(...thrusters, ...[-ORB_RADIUS, 0, ORB_RADIUS].map((dy) => smokeAround({ x, y: y + dy }))) > COVERED;

const isFree = ({ homing, falling, body }: Trip) => !homing && !falling && body.cannon === null;
const isCaught = ({ refuge }: Trip, smoke: readonly number[]) => refuge === null && Math.max(...smoke) > IN_SMOKE[0];

/** Surveille la fumée et l'usure ; rend la fuite ou la panne à jouer quand elle arrive. */
export function createFaults(trip: Trip) {
  const wear = createWear();
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let smoke: [number, number] = [0, 0];
  let covered = false;
  let since = 0;
  let wind: Stir | null = null;
  return (dt: number, held: boolean, stir: Stir | null): Stage | null => {
    const { body } = trip;
    const at = body.at();
    wind = stir;
    if (calm || isHuman()) return null;
    since += dt;
    if (since >= PROBE_S) {
      since = 0;
      smoke = [smokeAround({ x: at.x - ASIDE_PX, y: at.y }), smokeAround({ x: at.x + ASIDE_PX, y: at.y })];
      covered = isCovered(at, smoke);
    }
    const free = !held && isFree(trip);
    const ready = free && !trip.busy;
    const fault = wear.step(dt, smoke, { fanned: !held && isFanned(at, stir), ready, covered });
    if (fault) return breakDown(trip, fault, () => wind);
    return free && isCaught(trip, smoke) ? flee(trip) : null;
  };
}
