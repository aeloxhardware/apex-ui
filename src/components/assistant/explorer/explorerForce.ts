/** Panne demandée depuis le panneau de développeur (Ctrl + Alt + D), au lieu d'attendre que la fumée la provoque (ADR 0020). */
import { onApex } from '@/events/apexEvents';
import type { Fault } from '@/utils/explorer/engineTrouble';
import { isHuman } from '@/utils/explorer/human/human';
import { NO_ENGINE } from '@/utils/explorer/human/humanPhrases';
import { RUSH } from '@/utils/explorer/explorerFlight';
import type { Stir } from '@/utils/pointerStir';
import { viewSize, type Stage, type Trip } from './explorerStages';
import { humanSays } from './explorerHuman';
import { breakDown } from './explorerTrouble';

type Wind = () => Stir | null;

const CLOSE_PX = 60;
/** Il n'arrivera pas plus haut (s). */
const CLIMB_S = 6;

/** Ce que demande le panneau (`apex-explorer-break`). */
interface Order {
  dead: Fault['dead'];
  human?: boolean | undefined;
  rebuild?: number | undefined;
}

/** Propulseurs propres, et celui qu'on n'a pas désigné tient bon. */
const faultOf = ({ dead, human = false, rebuild }: Order): Fault => ({ kind: 'failure', dead, soot: [0, 0], alone: true, human, rebuild });

/** Sorti de sa bulle pour cela : il monte d'abord assez haut pour qu'on le voie tomber. */
export function climbThenBreak(trip: Trip, order: Order, wind: Wind): Stage {
  // Ni fumée ni bobine ne le détournent en chemin.
  trip.falling = true;
  let age = 0;
  const stage: Stage = (dt) => {
    const { width, height } = viewSize();
    const goal = { x: 0.45 * width, y: 0.32 * height };
    const { x, y } = trip.body.at();
    age += dt;
    trip.body.fly(goal, dt, RUSH);
    if (Math.hypot(goal.x - x, goal.y - y) > CLOSE_PX && age < CLIMB_S) return stage;
    return breakDown(trip, faultOf(order), wind);
  };
  return stage;
}

/** Déjà dehors : la panne se déclare là où il est, même s'il rentrait ; pas en main. */
export function watchBreaks(trip: Trip, pointer: { down: boolean }, play: (stage: Stage) => void, wind: Wind): () => void {
  return onApex('apex-explorer-break', (order) => {
    if (pointer.down) return;
    order.accept();
    if (isHuman()) {
      trip.hand.merge(0);
      play(humanSays(trip, trip.talk(NO_ENGINE)));
      return;
    }
    trip.body.landing = false;
    trip.hand.merge(0);
    play(breakDown(trip, faultOf(order), wind));
  });
}
