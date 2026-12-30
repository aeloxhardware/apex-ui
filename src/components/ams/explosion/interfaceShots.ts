// Captures de la fenêtre pour l'aspiration (ADR 0013) : demandées à l'application pendant que la bobine vole, gardées en mémoire le
// temps de l'effet, jamais enregistrées ni envoyées. Dans un navigateur il n'y en a pas : l'explosion se joue sans aspiration.
import { patchCapture, type Capture, type PixelBox } from './shotPatch';

const density = () => window.devicePixelRatio || 1;

/** Marge autour de la bobine : son ombre, et le chemin d'une image à la suivante (px). */
const MARGIN_PX = 34;

/** Suit la bobine et sa bulle jusqu'à l'arrivée d'une capture : elle peut les montrer partout où elles sont passées. */
function watchSpools(): () => PixelBox[] {
  const passed = new Map<Element, PixelBox>();
  const look = () => {
    for (const el of document.querySelectorAll('[data-apex-spool-out] > *')) {
      const { left, top, right, bottom } = el.getBoundingClientRect();
      const known = passed.get(el);
      passed.set(el, {
        left: Math.min(left - MARGIN_PX, known?.left ?? Infinity),
        top: Math.min(top - MARGIN_PX, known?.top ?? Infinity),
        right: Math.max(right + MARGIN_PX, known?.right ?? -Infinity),
        bottom: Math.max(bottom + MARGIN_PX, known?.bottom ?? -Infinity),
      });
    }
  };
  let id = 0;
  const frame = () => {
    look();
    id = requestAnimationFrame(frame);
  };
  frame();
  return () => {
    cancelAnimationFrame(id);
    look();
    return [...passed.values()];
  };
}

const inPixels = (box: PixelBox): PixelBox => {
  const d = density();
  return { left: box.left * d, top: box.top * d, right: box.right * d, bottom: box.bottom * d };
};

/** Une image de toute la fenêtre ; `null` si elle est impossible. */
async function capture(): Promise<Capture | null> {
  const ask = window.apexDesktop?.captureUiPixels;
  if (!ask) return null;
  const view = [window.innerWidth, window.innerHeight, density()].join();
  const passed = watchSpools();
  try {
    const shot = await ask(null);
    const hidden = passed().map(inPixels);
    return view === [window.innerWidth, window.innerHeight, density()].join() ? { ...shot, hidden } : null;
  } catch {
    passed();
    return null;
  }
}

export const canCapture = () => typeof window.apexDesktop?.captureUiPixels === 'function';

/** Fenêtre au moment où une bobine est prise : elle dit ce qu'il y a derrière un vol trop court pour être contourné. */
let atGrab: Capture | null = null;
let grabs = 0;

export async function shootAtGrab(): Promise<void> {
  const mine = ++grabs;
  atGrab = null;
  const shot = await capture();
  if (mine === grabs) atGrab = shot;
}

/** Plus aucune bobine dehors : rien de la fenêtre ne reste en mémoire. */
export function forgetShots(): void {
  grabs++;
  atGrab = null;
}

export interface Aim {
  /** Appelle `use` avec l'image la plus récente, tout de suite si elle est là, sinon à son arrivée ; `null` s'il n'y en aura pas. */
  whenReady: (use: (shot: Capture | null) => void) => void;
  drop: () => void;
}

/** Âge minimal de la dernière capture au point d'impact : plus tard, elle n'arriverait pas à temps (ms). */
const LEAD_MS = 110;
/** Le temps que l'infobulle de la bobine tenue ait disparu de l'écran (ms). */
const FRAME_MS = 50;
/** Écart utile entre deux captures (ms). */
const APART_MS = 100;

/** Prépare l'image de la fenêtre pour un impact dans `inMs`. `spool` : où la bobine se montre à partir de cet instant (px). */
export function aimAt(spool: PixelBox, inMs: number): Aim {
  const shots: Capture[] = [];
  const older = atGrab;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let waiting = 0;
  let deliver: ((shot: Capture | null) => void) | null = null;
  const settle = () => {
    const [last, ...before] = shots;
    if (!deliver || (!last && waiting > 0)) return;
    deliver(last ? patchCapture(last, [...before, ...(older ? [older] : [])]) : null);
    deliver = null;
    shots.length = 0;
  };
  const shoot = async () => {
    const shot = await capture();
    waiting--;
    if (shot) shots.unshift({ ...shot, hidden: [...shot.hidden, ...(deliver ? [inPixels(spool)] : [])] });
    settle();
  };
  const plan = (delay: number) => {
    waiting++;
    timers.push(setTimeout(() => void shoot(), delay));
  };
  if (canCapture()) {
    plan(FRAME_MS);
    if (inMs - LEAD_MS > APART_MS) plan(inMs - LEAD_MS);
  }
  return {
    whenReady: (then) => {
      deliver = then;
      settle();
    },
    drop: () => {
      timers.forEach(clearTimeout);
      deliver = null;
      shots.length = 0;
    },
  };
}
