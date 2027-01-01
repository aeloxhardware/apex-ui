/** Pris dans la fumée d'une explosion, il se sauve par la sortie la plus proche (ADR 0020) : sa panne se déclare dehors, où on la voit. */
import { RUSH } from '@/utils/explorer/explorerFlight';
import { refugeFrom } from '@/utils/explorer/smokeRefuge';
import { smokeAround } from './explorerPlaces';
import { hush, viewSize, wander, type Stage, type Trip } from './explorerStages';

/** Le nuage grossit et dérive : le chemin est revu à ce rythme (s). */
const REPLAN_S = 0.3;
/** Assez longtemps pour sortir et pour que la panne se déclare (s). */
const FLEE_S = 6;

/** Le mot en cours reste affiché ; un examen ou une question s'arrêtent là. */
export function flee(trip: Trip): Stage {
  const { body, hand } = trip;
  if (trip.busy) hush(trip);
  hand.light(null);
  let [age, planned] = [0, 0];
  let refuge = (trip.refuge = refugeFrom(body.at(), viewSize(), smokeAround));
  const stage: Stage = (dt) => {
    age += dt;
    if (age - planned > REPLAN_S && smokeAround(body.at()) > 0) {
      planned = age;
      refuge = trip.refuge = refugeFrom(body.at(), viewSize(), smokeAround);
    }
    body.fly(refuge, dt, RUSH);
    body.look = refuge;
    if (age < FLEE_S) return stage;
    hush(trip);
    return wander(trip);
  };
  return stage;
}
