/** Le « check » (ADR 0022) : la souris laissée devant l'Assistant devenu humain devient un poing, et il vient taper dedans. */
import { isHuman } from '@/utils/explorer/human/human';
import { CHECKED, LEFT_HANGING } from '@/utils/explorer/human/humanPhrases';
import { humanSays } from './explorerHuman';
import { humanOf, live } from './explorerHumanBody';
import { hush, type Stage, type Trip } from './explorerStages';

interface Point {
  x: number;
  y: number;
}

/** Temps à rester devant lui avant qu'il réagisse (s, choix de l'utilisateur). */
const WAIT_S = 0.6;
/** Devant lui : de part et d'autre de sa poitrine, de son front à ses hanches (px). */
const FRONT = { aside: 52, above: 95, below: 85 };
/** Il recule le poing, frappe, reste au contact, puis le ramène (s). */
const [BACK_S, HIT_S, PRESS_S, REST_S] = [0.28, 0.13, 0.16, 0.35];
const SPARK_S = 0.24;
const SPARKS = 10;

const ease = (k: number) => k * k * (3 - 2 * k);

/** À quel point le poing est tendu à l'instant `t` : recul, frappe, léger rebond. */
function fistAt(t: number): number {
  if (t < BACK_S) return -0.3 * ease(t / BACK_S);
  const hit = Math.min(1, (t - BACK_S) / HIT_S);
  const after = Math.max(0, t - BACK_S - HIT_S);
  return -0.3 + 1.3 * hit * hit - 0.07 * Math.sin(Math.PI * Math.min(1, after / PRESS_S));
}

/** Petits traits qui jaillissent du contact ; `k` de 0 à 1. */
const burst = ({ x, y }: Point, k: number): string =>
  Array.from({ length: SPARKS }, (_, i) => {
    const angle = (2 * Math.PI * (i + 0.5)) / SPARKS;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const [from, to] = [24 + 26 * k, 24 + 26 * Math.sqrt(k) + 9 * (1 - k)];
    return `M${(x + from * c).toFixed(1)} ${(y + from * s).toFixed(1)}L${(x + to * c).toFixed(1)} ${(y + to * s).toFixed(1)}`;
  }).join('');

/** Il s'arrête et tape dans le poing ; si la souris s'en va avant, il le prend mal. */
function bump(trip: Trip, mouse: () => Point | null): Stage {
  hush(trip);
  trip.body.landing = true;
  trip.hand.check(true);
  const contact = BACK_S + HIT_S;
  let age = 0;
  const end = (lines: readonly string[]): Stage => {
    trip.hand.check(false);
    trip.hand.fire(null);
    return humanSays(trip, trip.talk(lines));
  };
  const stage: Stage = (dt) => {
    const before = age;
    age += dt;
    const at = mouse();
    if (!at && before < contact) return end(LEFT_HANGING);
    if (at && age < contact + PRESS_S) humanOf(trip).punch(at, fistAt(age));
    live(trip, dt, {});
    const spark = (age - contact) / SPARK_S;
    if (at && spark >= 0) trip.hand.fire(spark < 1 ? { bolts: '', sparks: burst(at, spark) } : null);
    return age < contact + PRESS_S + REST_S ? stage : end(CHECKED);
  };
  return stage;
}

/** Surveille la souris ; `step` rend l'acte à jouer quand elle est restée devant lui. */
export function watchFist(trip: Trip) {
  let mouse: Point | null = null;
  let [waited, isSpent] = [0, false];
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') mouse = { x: e.clientX, y: e.clientY };
  };
  const onOut = () => (mouse = null);
  window.addEventListener('pointermove', onMove, true);
  document.documentElement.addEventListener('pointerleave', onOut);
  /** La souris, si elle est devant lui et sur rien d'autre. */
  const inFront = (): Point | null => {
    if (!mouse) return null;
    const { x, y } = trip.body.at();
    const [dx, dy] = [mouse.x - x, mouse.y - y];
    if (Math.abs(dx) > FRONT.aside || dy < -FRONT.above || dy > FRONT.below) return null;
    return document.elementFromPoint(mouse.x, mouse.y)?.closest('[data-human="true"]') ? mouse : null;
  };
  const isBusy = () => trip.homing || trip.falling || trip.body.spool || !trip.body.human?.isCalm();
  return {
    step: (dt: number, isHeld: boolean): Stage | null => {
      if (!isHuman() || !trip.body.human) return null;
      const at = isHeld ? null : inFront();
      if (!at) {
        [waited, isSpent] = [0, false];
        if (isHeld) trip.hand.check(false);
        return null;
      }
      // Une fois par passage : il faut ôter la souris pour recommencer.
      if (isSpent || isBusy()) return null;
      waited += dt;
      if (waited < WAIT_S) return null;
      isSpent = true;
      return bump(trip, inFront);
    },
    stop: () => {
      window.removeEventListener('pointermove', onMove, true);
      document.documentElement.removeEventListener('pointerleave', onOut);
    },
  };
}
