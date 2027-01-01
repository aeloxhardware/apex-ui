/** Une sortie de l'Assistant, image par image : le pointeur qui le tient, ce qui l'interrompt, et ses étapes (`explorerStages.ts`). */
import { emitApex, onApex } from '@/events/apexEvents';
import { insideView } from '@/utils/explorer/explorerFlight';
import { CAUGHT } from '@/utils/explorer/troublePhrases';
import { isHuman } from '@/utils/explorer/human/human';
import { LANDED, NO_ENGINE } from '@/utils/explorer/human/humanPhrases';
import { recentre } from '@/utils/explorer/explorerHold';
import { LEAVING, SPOOL_ALERT } from '@/utils/explorer/explorerPhrases';
import { outingSeconds } from '@/utils/explorer/explorerMind';
import { interceptTime } from '@/utils/explorer/spoolDefence';
import { trackStir, type Stir } from '@/utils/pointerStir';
import { leaveTime } from '@/utils/spoolToss';
import { createBody } from './explorerBody';
import type { ExplorerPainter } from './explorerGl';
import type { EscapePoint } from './useOrbEscape';
import { climbThenBreak, watchBreaks } from './explorerForce';
import { carryHuman, dropHuman, humanHome } from './explorerHuman';
import { watchFist } from './explorerHumanFist';
import { watchDanger } from './explorerHumanGuard';
import { watchHands } from './explorerHumanSpool';
import { watchSmoke } from './explorerHumanSmoke';
import { createFaults } from './explorerTrouble';
import { createTrip, goHome, hush, shootDown, speak, viewSize, type Offer, type Stage, type Stagehand, type Trip } from './explorerStages';

interface OutingInput extends Stagehand {
  painter: ExplorerPainter;
  /** Où il était en sortant, et le pointeur qui l'a tiré, encore enfoncé. */
  from: EscapePoint;
  /** Placement à l'écran, à chaque image. */
  place: (at: { x: number; y: number }, eye: { x: number; y: number }, dt: number) => void;
  onHome: () => void;
}

const MAX_STEP_S = 0.1;
/** Autour de sa bulle, le relâcher le fait rentrer (px). */
const HOME_REACH = 62;
/** Temps gardé pour le mot de la fin et le trajet du retour (s). */
const RETURN_S = 5;

interface Pointer {
  id: number;
  x: number;
  y: number;
  down: boolean;
  /** Écart entre son centre et la souris au moment de la prise. */
  off: { x: number; y: number };
}

/** Celui qui l'a tiré de sa bulle, encore enfoncé ; aucun s'il en sort seul. */
const pointerOf = ({ pointerId: id, x, y, orb, dead }: EscapePoint): Pointer => ({
  id,
  x,
  y,
  down: dead === undefined,
  off: { x: orb.x - x, y: orb.y - y },
});

/** Suit le pointeur qui le tient ; rend la fonction d'arrêt. */
function trackPointer(pointer: Pointer): () => void {
  const onMove = (e: PointerEvent) => {
    if (e.pointerId === pointer.id && pointer.down) Object.assign(pointer, { x: e.clientX, y: e.clientY });
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === pointer.id) pointer.down = false;
  };
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
  return () => {
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
  };
}

const homeward = (trip: Trip): Stage => (isHuman() ? humanHome(trip) : goHome(trip, null));

/** En main ; relâché, il part se promener, ou rentre s'il est posé dans sa bulle. */
function holdBy(trip: Trip, pointer: Pointer, parting: readonly string[] = LEAVING): Stage {
  const stage: Stage = (dt) => {
    pointer.off = recentre(pointer.off, dt);
    const hand = { x: pointer.x + pointer.off.x, y: pointer.y + pointer.off.y };
    if (isHuman()) carryHuman(trip, hand, dt);
    else trip.body.hold(hand, dt);
    if (pointer.down) return stage;
    trip.body.letGo();
    const home = trip.hand.home();
    if (home && Math.hypot(home.x - pointer.x, home.y - pointer.y) < HOME_REACH) return homeward(trip);
    if (isHuman()) return dropHuman(trip, parting);
    const rest = insideView(pointer, viewSize());
    return speak(trip, trip.talk(parting), () => rest);
  };
  return stage;
}

/** Comment commence la sortie : tiré de sa bulle, ou sorti par le panneau de développeur. */
function opening(trip: Trip, { dead, human, rebuild }: EscapePoint, pointer: Pointer, wind: () => Stir | null): Stage {
  if (!dead) return holdBy(trip, pointer, isHuman() ? LANDED : LEAVING);
  return isHuman() ? dropHuman(trip, NO_ENGINE) : climbThenBreak(trip, { dead, human, rebuild }, wind);
}

/** Une bobine lancée de `from` passe au large : il s'écarte, à l'opposé d'elle. */
function dodge(trip: Trip, from: { x: number; y: number }): Stage {
  hush(trip);
  const { x, y } = trip.body.at();
  const away = insideView({ x: x + (x < from.x ? -170 : 170), y: y - 110 }, viewSize());
  const spot = { ...away, look: { x: from.x, y: from.y } };
  return speak(trip, trip.talk(SPOOL_ALERT), () => spot);
}

/** Une bobine lancée : il l'abat si elle fonce sur lui, l'esquive sinon ; ni en main, ni en rentrant, ni en panne. */
function watchSpools(trip: Trip, pointer: Pointer, play: (stage: Stage) => void): (() => void)[] {
  const isFree = () => !pointer.down && !trip.body.landing && !trip.falling;
  return [
    onApex('apex-spool-threat', ({ toss, shoot }) => {
      const hit = isFree() ? interceptTime(toss, trip.body.at(), leaveTime(toss, viewSize())) : null;
      if (hit === null) return;
      play(shootDown(trip, toss, hit));
      shoot(hit);
    }),
    onApex('apex-spool-launch', ({ spool }) => {
      if (isFree()) play(dodge(trip, spool));
    }),
  ];
}

/** Ce qui l'interrompt, à chaque image : une panne, un danger, la fumée, un poing tendu ; `rest` rend les fonctions d'arrêt. */
function createReflexes(trip: Trip, pointer: Pointer) {
  const [faults, danger, smoke, fist] = [createFaults(trip), watchDanger(trip), watchSmoke(trip), watchFist(trip)];
  const hands = watchHands(trip);
  const onSpool = onApex('apex-spool-threat', ({ toss, shoot, take }) => {
    if (!hands.catches(toss, take)) danger.parry(toss, shoot);
  });
  return {
    stops: [danger.stop, fist.stop, hands.stop, onSpool],
    step: (dt: number, wind: Stir | null): Stage | null => {
      const fault = faults(dt, pointer.down, wind);
      const spool = hands.step(dt, pointer.down);
      return danger.step(dt) ?? smoke(dt, pointer.down) ?? spool ?? fist.step(dt, pointer.down) ?? fault;
    },
    tell: () => {
      danger.tell();
      hands.tell();
    },
  };
}

export function startOuting({ painter, from, place, onHome, ...hand }: OutingInput) {
  const body = createBody(from.orb, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const trip = createTrip(body, hand, outingSeconds() - RETURN_S);
  const pointer = pointerOf(from);
  let wind: Stir | null = null;
  let stage: Stage | null = opening(trip, from, pointer, () => wind);
  const play = (next: Stage) => (stage = next);
  let [over, frame, last] = [false, 0, performance.now()];
  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    offs.forEach((off) => off());
    hush(trip);
    emitApex('apex-explorer-move', null);
    onHome();
  };
  const stir = trackStir();
  const reflexes = createReflexes(trip, pointer);
  const offs = [
    stir.stop,
    ...reflexes.stops,
    trackPointer(pointer),
    onApex('apex-space-transition', finish),
    onApex('apex-shutdown-begin', finish),
    ...watchSpools(trip, pointer, play),
    watchBreaks(trip, pointer, play, () => wind),
  ];
  const step = (dt: number) => {
    if (!pointer.down) trip.left -= dt;
    // Une boîte de dialogue s'ouvre : il rentre, sans un mot.
    if (!pointer.down && trip.left > 0 && document.querySelector('[aria-modal="true"]')) {
      trip.left = 0;
      stage = homeward(trip);
    }
    wind = stir.step(dt);
    stage = (reflexes.step(dt, wind) ?? stage)?.(dt) ?? null;
    body.advance(dt);
    reflexes.tell();
  };
  const tick = (now: number) => {
    const dt = Math.min(MAX_STEP_S, Math.max(0, (now - last) / 1000));
    step(dt);
    last = now;
    if (!stage) {
      finish();
      return;
    }
    painter.draw(body.frame());
    place(body.at(), body.eye(), dt);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return {
    /** L'utilisateur le reprend en main. */
    grab: (e: { pointerId: number; clientX: number; clientY: number }) => {
      if (over) return;
      const { x, y } = body.at();
      const off = { x: x - e.clientX, y: y - e.clientY };
      Object.assign(pointer, { id: e.pointerId, x: e.clientX, y: e.clientY, down: true, off });
      const caught = trip.falling;
      hush(trip);
      body.landing = false;
      hand.merge(0);
      stage = holdBy(trip, pointer, isHuman() ? LANDED : caught ? CAUGHT : LEAVING);
    },
    choose: (key: Offer['key']) => (trip.chosen = key),
    /** Rappelé dans sa bulle. */
    recall: () => {
      if (!over && !(isHuman() ? trip.homing : body.landing)) stage = homeward(trip);
    },
    stop: finish,
  };
}
export type Outing = ReturnType<typeof startOuting>;
