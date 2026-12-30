// Mouvements de la bobine sortie de l'AMS : en main, lancée, puis reposée. Chaque fonction anime la copie `el` à partir de
// sa pose courante et rend de quoi l'arrêter ; la suite (changement d'étape) passe par `spoolTrips.ts`.
import { realTime, slowed } from '@/utils/explorer/spoolDefence';
import { emitApex, onApex } from '@/events/apexEvents';
import type { FilamentFinish } from '@/utils/filamentCatalog';
import { SPOOL_HELD_TIP } from '@/utils/amsTooltips';
import { burstPoint, leaveTime, releaseVelocity, tossAt, tossSpin, type FlyingSpool, type PointerSample } from '@/utils/spoolToss';
import { hideBottomTip, showBottomTip } from '../edit-node/bottomTooltip';
import { nearestSlot } from './amsLayout';
import { moveEntry } from './amsSpoolsState';
import { amsOrder, updateAmsEntries } from './amsStore';
import { aimSpoolExplosion, getReadyToExplode, playSpoolExplosion } from './spoolExplosion';
import { bringSpoolBack, endSpoolTrip, updateSpoolTrip, type SpoolTrip } from './spoolTrips';

/** Distance hors du boîtier à partir de laquelle la bobine en sort ; elle y revient dès que la souris y rentre. */
const LEAVE_PX = 12;
const SETTLE_MS = 70;
const FADE_S = 0.09;
/** Temps laissé à l'explosion avant que la bobine ne reparaisse dans l'AMS. */
const AFTER_BURST_MS = 550;

/** Centre (px de la fenêtre), agrandissement, angle (rad) et élan de la copie. */
export interface SpoolPose {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  angle: number;
  vx: number;
  vy: number;
}

export interface SpoolLookInHand {
  color: string;
  finish: FilamentFinish | null;
  label: string;
}

export function poseIn({ box, size }: SpoolTrip): SpoolPose {
  return {
    x: box.left + box.width / 2,
    y: box.top + box.height / 2,
    scaleX: box.width / size.width,
    scaleY: box.height / size.height,
    angle: 0,
    vx: 0,
    vy: 0,
  };
}

export function applyPose(el: HTMLElement, pose: SpoolPose, size: SpoolTrip['size']) {
  // Le calque est fixe, mais son origine n'est pas toujours celle de la fenêtre (cadre des avis, cf. SpoolFlight).
  const origin = el.parentElement?.getBoundingClientRect();
  const x = pose.x - size.width / 2 - (origin?.left ?? 0);
  const y = pose.y - size.height / 2 - (origin?.top ?? 0);
  el.style.transform = `translate(${x}px, ${y}px) rotate(${pose.angle}rad) scale(${pose.scaleX}, ${pose.scaleY})`;
}

/** Appelle `step` à chaque image, jusqu'à ce qu'elle rende faux ou qu'on arrête. */
function everyFrame(step: (now: number) => boolean): () => void {
  let id = 0;
  const frame = () => {
    if (step(performance.now())) id = requestAnimationFrame(frame);
  };
  frame();
  return () => cancelAnimationFrame(id);
}

const isIn = (r: DOMRect, x: number, y: number, margin: number) =>
  x >= r.left - margin && x <= r.right + margin && y >= r.top - margin && y <= r.bottom + margin;

/** Vrai quand la souris est assez loin du boîtier de l'AMS pour en sortir la bobine. */
export function isOutOfBox(box: Element | null | undefined, x: number, y: number): boolean {
  return !!box && !isIn(box.getBoundingClientRect(), x, y, LEAVE_PX);
}

function whatIsUnder(x: number, y: number, now: SpoolTrip['over']): SpoolTrip['over'] {
  const box = document.querySelector('[data-ams-box]');
  if (!box) return 'out';
  const trash = box.querySelector('[data-ams-trash]');
  if (trash && isIn(trash.getBoundingClientRect(), x, y, 0)) return 'trash';
  return isIn(box.getBoundingClientRect(), x, y, now === 'out' ? 0 : LEAVE_PX) ? 'ams' : 'out';
}

/** L'emplacement vide suit la souris : c'est là que la bobine se posera. */
function bringSlotUnder(id: string, x: number) {
  const slots = [...document.querySelectorAll<HTMLElement>('[data-ams-box] [data-ams-spool]')].map((el) => el.parentElement);
  // Positions de la mise en page, et non celles de l'écran : les bobines sont peut-être encore en train de glisser.
  const centers = slots.map((slot) => {
    const frame = slot?.offsetParent?.getBoundingClientRect();
    return slot && frame ? frame.left + slot.offsetLeft + slot.offsetWidth / 2 : Infinity;
  });
  updateAmsEntries((list) => moveEntry(list, id, nearestSlot(centers, x)));
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function release(id: string, over: SpoolTrip['over']) {
  if (over === 'trash' && amsOrder().length > 1) {
    updateAmsEntries((list) => list.filter((e) => e.id !== id));
    endSpoolTrip(id);
    return;
  }
  updateSpoolTrip(id, { phase: over === 'out' && !reducedMotion() ? 'thrown' : 'docking' });
}

/** Prise saisie au même endroit de la bobine, ramenée sur elle si la souris l'a devancée. */
function gripOf({ box, pointer }: SpoolTrip) {
  const keep = (v: number) => Math.max(-0.4, Math.min(0.4, v));
  return {
    x: keep((pointer.x - box.left) / box.width - 0.5),
    y: keep((pointer.y - box.top) / box.height - 0.5),
  };
}

/**
 * Texte du bandeau du bas tant que la bobine est tenue. En apparaissant sous la souris, le calque fait « quitter » l'élément
 * survolé, qui efface alors ce texte : il est remis aussitôt.
 */
function keepHeldTip(): () => void {
  const show = () => showBottomTip(SPOOL_HELD_TIP);
  show();
  const off = onApex('apex-reset-tooltip', () => queueMicrotask(show));
  return () => {
    off();
    hideBottomTip();
  };
}

export function holdSpool(el: HTMLElement, pose: SpoolPose, trip: SpoolTrip): () => void {
  const { id, size, pointer } = trip;
  const grip = gripOf(trip);
  const first = { ...pose };
  const start = performance.now();
  let at = { x: pointer.x, y: pointer.y };
  let over = trip.over;
  let shrink = 1;
  let samples: PointerSample[] = [{ ...at, t: start }];
  if (!reducedMotion()) getReadyToExplode();

  const follow = (now: number) => {
    const k = Math.exp(-(now - start) / SETTLE_MS);
    shrink += ((over === 'trash' ? 0.8 : 1) - shrink) * 0.2;
    pose.scaleX = shrink * (1 + (first.scaleX - 1) * k);
    pose.scaleY = shrink * (1 + (first.scaleY - 1) * k);
    const [startX, startY] = [pointer.x - grip.x * size.width * first.scaleX, pointer.y - grip.y * size.height * first.scaleY];
    pose.x = at.x - grip.x * size.width * pose.scaleX + (first.x - startX) * k;
    pose.y = at.y - grip.y * size.height * pose.scaleY + (first.y - startY) * k;
    pose.angle = 0;
    applyPose(el, pose, size);
    return true;
  };
  const stopFrames = everyFrame(follow);

  const end = (thrown: boolean) => {
    follow(performance.now()); // elle part de la souris, même si l'affichage est en retard sur elle
    Object.assign(pose, thrown ? releaseVelocity(samples, performance.now()) : { vx: 0, vy: 0 });
    if (thrown) release(id, over);
    else updateSpoolTrip(id, { phase: 'docking' });
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== pointer.id) return;
    if (e.buttons === 0) return end(false); // relâchée hors de la fenêtre, sans que le navigateur l'ait dit
    at = { x: e.clientX, y: e.clientY };
    samples = [...samples.slice(-11), { ...at, t: performance.now() }];
    over = whatIsUnder(at.x, at.y, over);
    updateSpoolTrip(id, { over });
    if (over === 'ams') bringSlotUnder(id, at.x);
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === pointer.id) end(e.type === 'pointerup');
  };
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
  const dropTip = keepHeldTip();
  return () => {
    stopFrames();
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
    dropTip();
  };
}

/** Lâchée hors de l'AMS : la vue 3D prend le relais si le plateau est dans la trajectoire, sinon elle explose en sortant. */
export function throwSpool(el: HTMLElement, pose: SpoolPose, trip: SpoolTrip, look: SpoolLookInHand): () => void {
  const { id, size } = trip;
  const { x, y, vx, vy } = pose;
  const spool: FlyingSpool = { id, x, y, vx, vy, ...size, ...look, start: performance.now() };
  let takeOver: number | null = null;
  let shotAt: number | null = null;
  emitApex('apex-spool-threat', { toss: spool, shoot: (t) => (shotAt = t) });
  const shot: number | null = shotAt; // abattue en vol par l'Assistant (ADR 0012) : elle n'atteint ni le plateau ni le bord
  if (shot === null) emitApex('apex-spool-launch', { spool, accept: (t) => (takeOver = t) });
  const relay: number | null = takeOver;
  const view = { width: window.innerWidth, height: window.innerHeight };
  const end = relay === null ? (shot ?? leaveTime(spool, view)) : relay + FADE_S;
  const spin = tossSpin(spool);
  const burst = burstPoint(tossAt(spool, end), view);
  const flown = shot === null ? (s: number) => s : slowed; // au ralenti pendant qu'il dégaine
  const aim = relay === null ? aimSpoolExplosion(burst, spool, (shot === null ? end : realTime(shot)) * 1000) : null;
  let arrived = false;
  const stop = everyFrame((now) => {
    const t = flown((now - spool.start) / 1000);
    if (t >= end) {
      arrived = true;
      updateSpoolTrip(id, { phase: 'away' });
      if (relay !== null) return false;
      const lead = playSpoolExplosion(burst, { ...spool, angle: spin * end, spin }, aim);
      bringSpoolBack(id, AFTER_BURST_MS + lead);
      return false;
    }
    Object.assign(pose, tossAt(spool, t), { angle: spin * t, scaleX: 1, scaleY: 1 });
    applyPose(el, pose, size);
    el.style.opacity = String(relay === null ? 1 : 1 - Math.max(0, (t - relay) / FADE_S));
    return true;
  });
  return () => {
    stop();
    if (!arrived) aim?.drop();
  };
}

/** Rejoint son emplacement, relu à chaque image : les autres bobines glissent peut-être encore. */
export function dockSpool(el: HTMLElement, pose: SpoolPose, trip: SpoolTrip): () => void {
  const { id, size } = trip;
  const first = { ...pose };
  const start = performance.now();
  const slotRect = () => document.querySelector(`[data-ams-box] [data-ams-spool="${id}"]`)?.getBoundingClientRect();
  const goal = slotRect();
  const far = goal ? Math.hypot(goal.left + goal.width / 2 - pose.x, goal.top + goal.height / 2 - pose.y) : 0;
  const duration = 180 + Math.min(260, far * 0.4);
  return everyFrame((now) => {
    const k = Math.min(1, (now - start) / duration);
    const slot = slotRect();
    if (!slot || k >= 1) {
      endSpoolTrip(id);
      return false;
    }
    const e = 1 - (1 - k) ** 3;
    const to = (from: number, goalValue: number) => from + (goalValue - from) * e;
    pose.x = to(first.x, slot.left + slot.width / 2);
    pose.y = to(first.y, slot.top + slot.height / 2);
    pose.scaleX = to(first.scaleX, slot.width / size.width);
    pose.scaleY = to(first.scaleY, slot.height / size.height);
    applyPose(el, pose, size);
    return true;
  });
}
