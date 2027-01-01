/** Ce que partagent les actes de l'Assistant devenu humain (ADR 0022) : son corps, ses déplacements au bas de la fenêtre, sa parole. */
import { Human, type View, type Want } from '@/utils/explorer/human/human';
import { humanReadingSeconds } from '@/utils/explorer/human/humanPhrases';
import { followPerch, groundFor } from './explorerHumanGround';
import { hush, type Stage, type Trip } from './explorerStages';

/** Il se déplie en ce temps quand il sort de sa bulle déjà humain (s). */
const UNFOLD_S = 1.8;
export type Next = (trip: Trip) => Stage | null;

export const pick = <T>(list: readonly T[]): T | undefined => list[Math.floor(Math.random() * list.length)];

/** Son corps, créé là où est la sphère s'il n'en a pas encore. */
export function humanOf({ body }: Trip): Human {
  body.landing = true; // plus de réacteurs : ni panne, ni tir, ni esquive
  return (body.human ??= new Human(body.at()));
}

/** Fait avancer son corps par `act` sur le sol où il est, et la place de l'Assistant avec lui ; rend la réponse de `act`. */
export function embody<T>(trip: Trip, dt: number, act: (human: Human, ground: View) => T): T {
  const human = humanOf(trip);
  if (human.grown() < 1) human.grow(dt / UNFOLD_S);
  const ground = groundFor(human);
  const answer = act(human, ground);
  followPerch(human, ground);
  trip.body.put(human.at());
  return answer;
}

/** Au sol : il va quelque part, ou reste là ; vrai une fois arrivé. */
export const live = (trip: Trip, dt: number, want: Want): boolean => embody(trip, dt, (human, ground) => human.live(dt, ground, want));

function say(trip: Trip, text: string) {
  hush(trip);
  trip.body.landing = true;
  trip.hand.say({ text, offers: [] });
}

/** Dit `text` en faisant `act`, puis se tait ; vrai quand c'est lu et qu'un silence a passé. */
export function speech(trip: Trip, text: string) {
  say(trip, text);
  const [long, rest] = [humanReadingSeconds(text), 0.8 + 1.4 * Math.random()];
  let age = 0;
  return {
    step: (dt: number): boolean => {
      const before = age;
      age += dt;
      if (before < long && age >= long) trip.hand.say(null);
      return age >= long + rest;
    },
    isTalking: () => age < long,
  };
}

/** Va jusqu'en `goal`, en marchant ou en courant, puis `next` ; renonce après `most` secondes. */
export function travel(trip: Trip, { goal, run, most = 14 }: { goal: number; run: boolean; most?: number }, next: Next): Stage {
  let age = 0;
  const stage: Stage = (dt) => {
    age += dt;
    return live(trip, dt, { goal, run }) || age > most ? next(trip) : stage;
  };
  return stage;
}
