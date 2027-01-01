/**
 * Les étapes d'une promenade : voler vers un endroit, dire un mot, examiner un modèle, proposer, rentrer. Chacune est appelée à
 * chaque image et rend la suivante (`null` : rentré). L'Assistant parle et propose ; il ne clique jamais à la place de l'utilisateur.
 */
import { emitApex } from '@/events/apexEvents';
import { homingSeconds, insideView, isThere } from '@/utils/explorer/explorerFlight';
import { DISMISS, FIX_FAILED, FIX_LABELS, reportTalk } from '@/utils/explorer/explorerMessages';
import { glancesAway } from '@/utils/explorer/explorerGaze';
import { PLACE_TALK, RETURNING, SCANNING, SPOOL_SHOT } from '@/utils/explorer/explorerPhrases';
import { createItinerary, createTalk, readingSeconds, type Sight } from '@/utils/explorer/explorerMind';
import type { FixKind, ModelReport } from '@/utils/explorer/modelReport';
import { kickAt, realTime, shotsAt, type Shots } from '@/utils/explorer/spoolDefence';
import { tossAt, type FlyingSpool } from '@/utils/spoolToss';
import { cannonSize, muzzleReach } from './explorerCannon';
import type { Body } from './explorerBody';
import { followModel, lookAround, smokeAround, toolNamed, type Spot } from './explorerPlaces';

export interface Offer {
  key: FixKind | 'dismiss';
  label: string;
  desc: string;
}

export interface Speech {
  text: string;
  offers: Offer[];
  /** Côté de la bulle de texte, pour ne pas couvrir le modèle dont il parle. */
  side?: 'left' | 'right';
}

/** À l'opposé du modèle examiné. */
const awayFrom = ({ x, box }: Spot): 'left' | 'right' => (box && box.x + box.width / 2 > x ? 'left' : 'right');

interface Point {
  x: number;
  y: number;
}

/** Ce que l'Assistant montre et ce qu'il sait de sa bulle. */
export interface Stagehand {
  /** Centre de sa bulle à cet instant, ou `null` si elle a disparu. */
  home: () => Point | null;
  /** Rayon du scanner jusqu'à ce contour du modèle, à l'écran ; `null` : il se referme. */
  beam: (rim: readonly Point[] | null) => void;
  /** Il se fond dans la sphère de sa bulle : 0 dehors, 1 rentré. */
  merge: (k: number) => void;
  /** Sous la souris, le curseur devient un poing tendu (ADR 0022). */
  check: (on: boolean) => void;
  /** Tirs sur une bobine, ou `null` : rien. */
  fire: (shots: Shots | null) => void;
  say: (speech: Speech | null) => void;
  /** Encadre l'outil dont il parle. */
  light: (tool: Element | null) => void;
}

export type Stage = (dt: number) => Stage | null;

export interface Trip {
  body: Body;
  hand: Stagehand;
  /** Temps qu'il lui reste à se promener (s). */
  left: number;
  chosen: Offer['key'] | null;
  /** Il attend une réponse, examine un modèle ou rentre : pas le moment de tomber en panne. */
  busy: boolean;
  /** En panne : rien d'autre ne l'occupe. */
  falling: boolean;
  /** Il rentre dans sa bulle. */
  homing: boolean;
  /** Il se sauve de la fumée, vers ce point. */
  refuge: Point | null;
  talk: ReturnType<typeof createTalk>;
  nextSight: ReturnType<typeof createItinerary>;
}

/** Avant l'arrivée : repli des propulseurs, puis fondu avec la sphère de la bulle (s). */
const FOLD_S = 1.4;
const MERGE_S = 0.45;
const SCAN_S = 3.2;
const OFFER_S = 14;
/** Un voyage plus long que cela n'aboutira pas (s). */
const TRAVEL_S = 7;

export const viewSize = () => ({ width: window.innerWidth, height: window.innerHeight });

export const createTrip = (body: Body, hand: Stagehand, left: number): Trip => ({
  body,
  hand,
  left,
  chosen: null,
  busy: false,
  falling: false,
  homing: false,
  refuge: null,
  talk: createTalk(),
  nextSight: createItinerary(),
});

/** Range ce qu'il montrait. */
export function hush(trip: Trip) {
  const { hand, body } = trip;
  trip.busy = trip.falling = trip.homing = false;
  trip.refuge = null;
  body.trouble = null;
  hand.say(null);
  hand.light(null);
  hand.beam(null);
  hand.fire(null);
  body.scan = 0;
  body.look = null;
  body.cannon = null;
}

export function goHome(trip: Trip, text: string | null): Stage {
  const { body, hand } = trip;
  hush(trip);
  trip.busy = trip.homing = true;
  if (text) hand.say({ text, offers: [] });
  const start = hand.home();
  if (!start) return () => null;
  const { x, y } = body.at();
  // Assez de temps pour lire son dernier mot, même s'il est tout près.
  const seconds = Math.max(homingSeconds(Math.hypot(start.x - x, start.y - y)), text ? 0.8 * readingSeconds(text) : 0);
  const follow = body.homing(seconds);
  let age = 0;
  const stage: Stage = (dt) => {
    const home = hand.home();
    age += dt;
    if (!home) return null;
    follow(home, age);
    // Il regarde sa bulle, puis l'utilisateur au moment d'y entrer.
    body.look = body.landing ? null : home;
    const left = seconds - age;
    if (left < MERGE_S + 0.4) hand.say(null);
    // Les propulseurs se replient avant la bulle, puis la sphère se fond dans celle qui l'attend.
    body.landing = left < FOLD_S;
    hand.merge(Math.min(1, Math.max(0, 1 - left / MERGE_S)));
    return left <= 0 ? null : stage;
  };
  return stage;
}

/** Reste à `spot` en parlant depuis `age` secondes, le regard partagé entre l'utilisateur et ce dont il parle. */
function stayAt({ body }: Trip, spot: Spot, age: number, dt: number) {
  body.fly(spot, dt);
  body.look = glancesAway(age) ? (spot.look ?? null) : null;
}

/** Dit un mot en restant à `goal`, puis repart. */
export function speak(trip: Trip, text: string, goal: () => Spot): Stage {
  hush(trip);
  trip.hand.say({ text, offers: [], side: awayFrom(goal()) });
  const long = readingSeconds(text);
  let age = 0;
  const stage: Stage = (dt) => {
    age += dt;
    stayAt(trip, goal(), age, dt);
    if (age < long) return stage;
    hush(trip);
    return wander(trip);
  };
  return stage;
}

/** Le canon reste sorti un instant après le tir : l'explosion passée, il se voit encore (s). */
const ADMIRE_S = 0.9;
const RECOIL_PX = 46;

/**
 * Abat la bobine à l'instant `at` de son vol, ralenti le temps qu'il dégaine : ses propulseurs se tournent vers elle, un canon démesuré lui pousse devant, tire
 * trois petits traits, et le recul le repousse.
 */
export function shootDown(trip: Trip, toss: FlyingSpool, at: number): Stage {
  const { body, hand } = trip;
  hush(trip);
  const from = body.at();
  const target = tossAt(toss, at);
  const hit = realTime(at);
  const [dx, dy] = [target.x - from.x, target.y - from.y];
  const far = Math.hypot(dx, dy) || 1;
  const recoil = { x: from.x - (dx / far) * RECOIL_PX, y: from.y - (dy / far) * RECOIL_PX };
  const goal: Spot = { ...insideView(recoil, viewSize()), box: { ...target, width: 0, height: 0 } };
  const size = cannonSize(far);
  const seconds = Math.min(0.5, Math.max(0.14, hit - 0.2));
  const stage: Stage = (dt) => {
    const t = (performance.now() - toss.start) / 1000;
    const me = body.at();
    body.fly(t > hit - 0.25 ? goal : from, dt);
    body.look = target;
    body.cannon = { angle: Math.atan2(target.x - me.x, target.y - me.y), size, kick: 0.45 * kickAt(hit, t), seconds };
    hand.fire(shotsAt(toss, me, hit, t, muzzleReach(size)));
    if (t < hit + ADMIRE_S) return stage;
    return speak(trip, trip.talk(SPOOL_SHOT), () => goal);
  };
  return stage;
}

function answer(trip: Trip, id: number, choice: Offer['key'], at: () => Spot): Stage {
  hush(trip);
  if (choice === 'dismiss') return speak(trip, trip.talk(DISMISS.done), at);
  let ok = false;
  emitApex('apex-explorer-fix', { id, fix: choice, done: (done) => (ok = done) });
  return speak(trip, trip.talk(ok ? FIX_LABELS[choice].done : FIX_FAILED), at);
}

function offersOf({ fixes }: ModelReport): Offer[] {
  return fixes.length > 0
    ? [
        ...fixes.map((key): Offer => ({ key, label: FIX_LABELS[key].label, desc: FIX_LABELS[key].desc })),
        { key: 'dismiss', label: DISMISS.label, desc: DISMISS.desc },
      ]
    : [];
}

/** Dit ce que l'examen a trouvé et attend un choix, s'il y a de quoi choisir. */
function conclude(trip: Trip, id: number, report: ModelReport, at: () => Spot): Stage {
  const text = reportTalk(report);
  const offers = offersOf(report);
  const [fix] = report.fixes;
  trip.hand.say({ text, offers, side: awayFrom(at()) });
  const tool = fix ? toolNamed(FIX_LABELS[fix].label) : null;
  const box = tool?.getBoundingClientRect();
  trip.hand.light(tool);
  trip.chosen = null;
  trip.busy = offers.length > 0;
  const long = offers.length > 0 ? OFFER_S : readingSeconds(text);
  let age = 0;
  const stage: Stage = (dt) => {
    age += dt;
    // Il montre des yeux l'outil dont il parle.
    stayAt(trip, box ? { ...at(), look: { x: box.x + box.width / 2, y: box.y + box.height / 2 } } : at(), age, dt);
    if (trip.chosen) return answer(trip, id, trip.chosen, at);
    if (age < long) return stage;
    hush(trip);
    return wander(trip);
  };
  return stage;
}

function examine(trip: Trip, id: number, at: () => Spot): Stage {
  const { body, hand } = trip;
  trip.busy = true;
  hand.say({ text: trip.talk(SCANNING), offers: [], side: awayFrom(at()) });
  let result: ModelReport | null | undefined;
  let age = 0;
  let line: Point | null = null;
  emitApex('apex-explorer-scan', {
    id,
    seconds: SCAN_S,
    done: (report) => (result = report),
    trace: (rim) => {
      if (!trip.busy) return; // interrompu : la fumée l'a fait partir
      hand.beam(rim);
      line = rim[Math.floor(rim.length / 2)] ?? null;
    },
  });
  const stage: Stage = (dt) => {
    age += dt;
    const spot = at();
    body.fly(spot, dt);
    body.scan = Math.min(1, body.scan + 3 * dt);
    // Il suit des yeux le trait de lumière.
    body.look = line ?? spot.look ?? null;
    if (result === undefined && age < SCAN_S + 3) return stage;
    hush(trip);
    return result ? conclude(trip, id, result, at) : wander(trip);
  };
  return stage;
}

/** Suit un modèle si la caméra bouge ; il est relu quatre fois par seconde. */
function follower({ body }: Trip, id: number, first: Spot): () => Spot {
  let [spot, read] = [first, 0];
  return () => {
    if (body.time() - read > 0.25) [spot, read] = [followModel(id) ?? spot, body.time()];
    return { ...spot, ...insideView(spot, viewSize()) };
  };
}

function visit(trip: Trip, { kind, spot }: Sight<Spot>): Stage {
  const { model } = spot;
  const at = model === undefined ? () => ({ ...spot, ...insideView(spot, viewSize()) }) : follower(trip, model, spot);
  let age = 0;
  const stage: Stage = (dt) => {
    const goal = at();
    age += dt;
    trip.body.fly(goal, dt);
    trip.body.look = goal.look ?? null;
    if (!isThere(trip.body.at(), goal, 18) && age < TRAVEL_S) return stage;
    if (model !== undefined) return examine(trip, model, at);
    return kind === 'model' ? wander(trip) : speak(trip, trip.talk(PLACE_TALK[kind]), at);
  };
  return stage;
}

/** Choisit la suite : un autre endroit s'il reste du temps, sinon le retour. */
export function wander(trip: Trip): Stage {
  const sights = trip.left > 0 ? lookAround() : [];
  // Il ne s'arrête pas dans la fumée s'il y a mieux à voir ailleurs.
  const clear = sights.filter(({ spot }) => smokeAround(spot) < 0.1);
  const sight = trip.nextSight(clear.length > 0 ? clear : sights);
  return sight ? visit(trip, sight) : goHome(trip, trip.talk(RETURNING));
}
