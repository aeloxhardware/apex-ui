/** L'Assistant devenu humain dans la fumée (ADR 0022) : il tousse, la main devant la bouche, et file respirer plus loin. */
import { clearSpot } from '@/utils/explorer/smokeRefuge';
import { HUMAN_PX, isHuman } from '@/utils/explorer/human/human';
import { SMOKED } from '@/utils/explorer/human/humanPhrases';
import { humanSays } from './explorerHuman';
import { humanOf, live } from './explorerHumanBody';
import { groundFor } from './explorerHumanGround';
import { smokeAround } from './explorerPlaces';
import { hush, type Stage, type Trip } from './explorerStages';

const PROBE_S = 0.15;
/** Fumée devant son visage qui le fait tousser. */
const THICK = 0.3;
/** Il tousse sur place, puis court (s) ; il se laisse ce temps avant d'y repenser (s). */
const COUGH_S = 1.7;
const RUN_S = 5;
const AGAIN_S = 5;
/** Son visage au-dessus de sa poitrine (px). */
const FACE_PX = 0.21 * HUMAN_PX;

/** Fumée qu'il respirerait, sa poitrine en `x`, `y`. */
const breathed = (x: number, y: number) => Math.max(smokeAround({ x, y }), smokeAround({ x, y: y - FACE_PX }));

/** Trois quintes : la main tressaute devant la bouche. */
const handAt = (age: number) => Math.min(1, age / 0.25) * (0.94 - 0.1 * Math.max(0, Math.sin(11 * age)));

function cough(trip: Trip, onOut: () => void): Stage {
  hush(trip);
  trip.body.landing = true;
  let age = 0;
  let goal: number | null = null;
  const stage: Stage = (dt) => {
    age += dt;
    const human = humanOf(trip);
    if (!trip.body.shield) human.cover(handAt(age));
    if (age < COUGH_S) {
      live(trip, dt, { mood: 'cough' });
      return stage;
    }
    const { x, y } = trip.body.at();
    goal ??= clearSpot(x, groundFor(human), (at) => breathed(at, y));
    if (!live(trip, dt, { goal, run: true }) && age < COUGH_S + RUN_S) return stage;
    onOut();
    return humanSays(trip, trip.talk(SMOKED));
  };
  return stage;
}

export function watchSmoke(trip: Trip) {
  let [clock, rest, isCoughing] = [0, 0, false];
  const isChoking = () => {
    const { x, y } = trip.body.at();
    return trip.body.human?.grown() === 1 && !trip.body.shield && breathed(x, y) > THICK;
  };
  return (dt: number, isHeld: boolean): Stage | null => {
    clock += dt;
    rest -= dt;
    if (clock < PROBE_S || !isHuman()) return null;
    clock = 0;
    // Interrompu en pleine toux (pris en main, rappelé) : il pourra recommencer.
    const isTaken = isHeld || trip.homing;
    if (isTaken) isCoughing = false;
    if (isTaken || trip.falling || isCoughing || rest > 0 || !isChoking()) return null;
    isCoughing = true;
    return cough(trip, () => ([isCoughing, rest] = [false, AGAIN_S]));
  };
}
