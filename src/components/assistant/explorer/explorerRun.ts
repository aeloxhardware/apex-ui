/** Une sortie de l'Assistant, image par image : le pointeur qui le tient, ce qui l'interrompt, et ses étapes (`explorerStages.ts`). */
import { onApex } from '@/events/apexEvents';
import { insideView } from '@/utils/explorer/explorerFlight';
import { recentre } from '@/utils/explorer/explorerHold';
import { LEAVING, SPOOL_ALERT } from '@/utils/explorer/explorerPhrases';
import { outingSeconds } from '@/utils/explorer/explorerMind';
import { interceptTime } from '@/utils/explorer/spoolDefence';
import { leaveTime } from '@/utils/spoolToss';
import { createBody } from './explorerBody';
import type { ExplorerPainter } from './explorerGl';
import type { EscapePoint } from './useOrbEscape';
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

/** En main ; relâché, il part se promener, ou rentre s'il est posé dans sa bulle. */
function holdBy(trip: Trip, pointer: Pointer): Stage {
  const stage: Stage = (dt) => {
    pointer.off = recentre(pointer.off, dt);
    trip.body.hold({ x: pointer.x + pointer.off.x, y: pointer.y + pointer.off.y }, dt);
    if (pointer.down) return stage;
    trip.body.letGo();
    const home = trip.hand.home();
    if (home && Math.hypot(home.x - pointer.x, home.y - pointer.y) < HOME_REACH) return goHome(trip, null);
    const rest = insideView(pointer, viewSize());
    return speak(trip, trip.talk(LEAVING), () => rest);
  };
  return stage;
}

/** Une bobine lancée de `from` passe au large : il s'écarte, à l'opposé d'elle. */
function dodge(trip: Trip, from: { x: number; y: number }): Stage {
  hush(trip);
  const { x, y } = trip.body.at();
  const away = insideView({ x: x + (x < from.x ? -170 : 170), y: y - 110 }, viewSize());
  const spot = { ...away, look: { x: from.x, y: from.y } };
  return speak(trip, trip.talk(SPOOL_ALERT), () => spot);
}

export function startOuting({ painter, from, place, onHome, ...hand }: OutingInput) {
  const body = createBody(from.orb, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const trip = createTrip(body, hand, outingSeconds() - RETURN_S);
  const pointer: Pointer = {
    id: from.pointerId,
    x: from.x,
    y: from.y,
    down: true,
    off: { x: from.orb.x - from.x, y: from.orb.y - from.y },
  };
  let stage: Stage | null = holdBy(trip, pointer);
  let [over, frame, last] = [false, 0, performance.now()];
  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    offs.forEach((off) => off());
    hush(trip);
    onHome();
  };
  const offs = [
    trackPointer(pointer),
    onApex('apex-space-transition', finish),
    onApex('apex-shutdown-begin', finish),
    onApex('apex-spool-threat', ({ toss, shoot }) => {
      if (pointer.down || body.landing) return;
      const hit = interceptTime(toss, body.at(), leaveTime(toss, viewSize()));
      if (hit === null) return;
      stage = shootDown(trip, toss, hit);
      shoot(hit);
    }),
    onApex('apex-spool-launch', ({ spool }) => {
      if (!pointer.down && !body.landing) stage = dodge(trip, spool);
    }),
  ];
  const step = (dt: number) => {
    if (!pointer.down) trip.left -= dt;
    // Une boîte de dialogue s'ouvre : il rentre, sans un mot.
    if (!pointer.down && trip.left > 0 && document.querySelector('[aria-modal="true"]')) {
      trip.left = 0;
      stage = goHome(trip, null);
    }
    stage = stage?.(dt) ?? null;
    body.advance(dt);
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
      hush(trip);
      body.landing = false;
      hand.merge(0);
      stage = holdBy(trip, pointer);
    },
    choose: (key: Offer['key']) => (trip.chosen = key),
    /** Rappelé dans sa bulle. */
    recall: () => {
      if (!over && !body.landing) stage = goHome(trip, null);
    },
    stop: finish,
  };
}
export type Outing = ReturnType<typeof startOuting>;
