import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { bubbleGive, bubbleTransform, springRests, stepSpring, stepStrain, type Spring } from '@/utils/explorer/orbEscape';

export interface EscapePoint {
  /** Pointeur. */
  x: number;
  y: number;
  pointerId: number;
  /** Centre de la sphère quand la bulle cède : elle rejoint la souris depuis là. */
  orb: { x: number; y: number };
  /** Sorti par le panneau de développeur, sans pointeur : les propulseurs (gauche, droite) qui lâcheront. */
  dead?: readonly [boolean, boolean];
  /** Et la panne doit finir en métamorphose (ADR 0022). */
  human?: boolean | undefined;
  /** Et chances qu'un seul propulseur éteint se démonte (0 à 1). */
  rebuild?: number | undefined;
}

interface EscapeOptions {
  /** Verre de la bulle, qui s'étire, et sphère, qui pousse dessus. */
  glass: RefObject<HTMLElement | null>;
  orb: RefObject<HTMLElement | null>;
  enabled: boolean;
  onEscape: (at: EscapePoint) => void;
}

/** En deçà, c'est un clic (px). */
const DRAG_FROM = 5;
/** La sphère va plus loin que le verre : elle appuie dessus. */
const ORB_LEAD = 0.45;

/**
 * Tirer la sphère hors de sa bulle : le verre résiste, s'étire, tremble quand il est près de céder, puis lâche. Relâchée avant,
 * elle revient avec un léger rebond. `wasDragged` dit si le geste qui se termine était un glissement, pour ne pas ouvrir la pilule.
 */
export function useOrbEscape({ glass, orb, enabled, onEscape }: EscapeOptions) {
  const dragged = useRef(false);
  const stop = useRef<(() => void) | null>(null);
  const escape = useRef(onEscape);
  escape.current = onEscape;
  useEffect(() => () => stop.current?.(), []);

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      dragged.current = false;
      if (!enabled || e.button !== 0) return;
      stop.current?.();
      stop.current = pull(e.nativeEvent, { glass, orb, dragged, escape });
    },
    [enabled, glass, orb],
  );
  return { onPointerDown, wasDragged: () => dragged.current };
}

interface Grip {
  glass: RefObject<HTMLElement | null>;
  orb: RefObject<HTMLElement | null>;
  dragged: RefObject<boolean>;
  escape: RefObject<(at: EscapePoint) => void>;
}

function pull({ clientX, clientY, pointerId }: PointerEvent, { glass, orb, dragged, escape }: Grip): () => void {
  const start = { x: clientX, y: clientY, pointerId };
  const at = { x: clientX, y: clientY };
  let [strain, last, frame, held] = [0, performance.now(), 0, true];
  let spring: Spring = { at: { x: 0, y: 0 }, speed: { x: 0, y: 0 } };
  const show = (give: { x: number; y: number }, tremble: number) => {
    if (glass.current) glass.current.style.transform = bubbleTransform(give, tremble);
    if (orb.current) orb.current.style.transform = `translate(${(give.x * ORB_LEAD).toFixed(2)}px, ${(give.y * ORB_LEAD).toFixed(2)}px)`;
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId !== start.pointerId) return;
    [at.x, at.y] = [e.clientX, e.clientY];
    if (Math.hypot(at.x - start.x, at.y - start.y) > DRAG_FROM) dragged.current = true;
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === start.pointerId) held = false;
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onMove, true);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
    show({ x: 0, y: 0 }, 0);
  };
  /** Tant qu'on tire ; faux quand la bulle vient de céder ou qu'on a relâché. */
  const strainOn = (dt: number, now: number) => {
    // Compté depuis la fin du seuil de clic : le verre part de zéro au lieu de sauter.
    const far = Math.hypot(at.x - start.x, at.y - start.y);
    const k = dragged.current ? Math.max(0, far - DRAG_FROM) / (far || 1) : 0;
    const tug = { x: (at.x - start.x) * k, y: (at.y - start.y) * k };
    strain = stepStrain(strain, Math.hypot(tug.x, tug.y), dt);
    spring = { at: bubbleGive(tug), speed: { x: 0, y: 0 } };
    show(spring.at, strain > 0.45 ? (strain - 0.45) * 2.4 * Math.sin(now / 21) : 0);
    if (strain < 1) return;
    held = false;
    const box = orb.current?.getBoundingClientRect();
    const centre = box ? { x: box.x + box.width / 2, y: box.y + box.height / 2 } : { ...at };
    escape.current({ ...at, pointerId, orb: centre });
  };
  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (held) strainOn(dt, now);
    else {
      for (let i = 0; i < 4; i++) spring = stepSpring(spring, dt / 4);
      show(spring.at, 0);
      if (springRests(spring)) {
        stop();
        return;
      }
    }
    frame = requestAnimationFrame(tick);
  };
  window.addEventListener('pointermove', onMove, true);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);
  frame = requestAnimationFrame(tick);
  return stop;
}
