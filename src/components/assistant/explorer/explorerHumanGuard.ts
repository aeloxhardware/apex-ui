/** L'Assistant devenu humain se protège (ADR 0022) : il lève un bouclier devant ses réacteurs qui reviennent, une bobine, une explosion. */
import { emitApex, onApex } from '@/events/apexEvents';
import { startExplosion, warmUpExplosions } from '@/components/ams/explosion';
import { createJettison, IMPACT_PX, type Burst, type Jettison } from '@/utils/explorer/jettison';
import { isHuman } from '@/utils/explorer/human/human';
import { SHIELDED } from '@/utils/explorer/human/humanPhrases';
import { createShield, OPEN_S, SHIELD_PX } from '@/utils/explorer/human/shield';
import { interceptTime, realTime } from '@/utils/explorer/spoolDefence';
import { leaveTime, tossAt, type Toss } from '@/utils/spoolToss';
import { humanSays } from './explorerHuman';
import { ASIDE, ORB_RADIUS } from './explorerShape';
import { viewSize, type Stage, type Trip } from './explorerStages';

interface Point {
  x: number;
  y: number;
}

/** Il garde le bouclier levé ce temps après l'explosion (s). */
const HOLD_S = 2.4;
/** Il se protège si le feu peut l'approcher à moins de cela (px). */
const WARY_PX = 230;
/** Une bobine qui passerait à cette distance de sa poitrine le percuterait (px). */
const BODY_PX = 150;
/** Le bouclier regarde un peu vers nous : on en voit la face. */
const TOWARD_US = 0.62;
/** Il pivote vers la menace avec ce retard (s), et le choc le repousse d'autant (px) en ce temps (s). */
const TURN_S = 0.07;
const [RECOIL_PX, RECOIL_S] = [26, 0.18];
const WAKE_PX = 60;

const ease = (k: number) => k * k * (3 - 2 * k);

/** Ses réacteurs se déboîtent là où ils sont ; le moteur d'explosions se prépare pendant leur vol. */
export function ejectEngines({ body }: Trip) {
  const { x, y } = body.at();
  warmUpExplosions();
  const aside = ASIDE * ORB_RADIUS;
  body.jettison = createJettison([{ x: x - aside, y }, { x: x + aside, y }], viewSize().width); // prettier-ignore
}

/** Vers où pointe le bras : il tourne sans sauter, et ne vise jamais franchement vers le bas. */
function createAim() {
  let angle: number | null = null;
  return {
    step: (from: Point, to: Point, dt: number) => {
      const wanted = Math.atan2(Math.min(0.35 * Math.abs(to.x - from.x), to.y - from.y), to.x - from.x);
      const gap = angle === null ? 0 : Math.atan2(Math.sin(wanted - angle), Math.cos(wanted - angle));
      angle = angle === null ? wanted : angle + gap * (1 - Math.exp(-dt / TURN_S));
    },
    at: () => ({ x: Math.cos(angle ?? 0), y: Math.sin(angle ?? 0) }),
    rest: () => (angle = null),
  };
}

const explode = ({ x, y }: Point) => startExplosion({ at: { x, y, inX: 0, inY: 0 }, suction: null });

/** Son bras et son bouclier : il le lève vers la menace, encaisse le choc, le range. */
function createGuard({ body }: Trip) {
  const [shield, aim] = [createShield(), createAim()];
  let recoil = 0;
  /** Le choc le fait glisser en arrière. */
  const slide = (dt: number) => {
    const by = recoil * (1 - Math.exp(-dt / RECOIL_S));
    recoil -= by;
    if (by > 0.01 && body.human?.isDown()) body.human.shift(-aim.at().x * by);
  };
  const holdUp = () => {
    const { human } = body;
    const now = shield.now();
    if (!human || now.open <= 0) {
      aim.rest();
      body.shield = null;
      return;
    }
    const { x, y } = aim.at();
    const long = Math.hypot(1, TOWARD_US);
    human.guard({ x, y }, ease(Math.min(1, 2.2 * now.open)));
    body.shield = { ...now, facing: [x / long, -y / long, TOWARD_US / long] };
  };
  return {
    strike: () => {
      shield.hit();
      recoil = RECOIL_PX;
    },
    /** `at` : la menace, ou `null` : il range son bouclier. */
    step: (dt: number, at: Point | null) => {
      if (at) aim.step(body.at(), at, dt);
      shield.step(dt, at !== null);
      slide(dt);
      holdUp();
    },
    /** Ce que le bouclier arrête, dans la fenêtre. */
    wall: () => {
      const { x, y } = body.at();
      const at = body.shieldAt();
      return at && { x: x + at.x, y: y + at.y, nx: aim.at().x, ny: aim.at().y, radius: SHIELD_PX, strength: at.open };
    },
  };
}

export function watchDanger(trip: Trip) {
  const { body } = trip;
  const guard = createGuard(trip);
  /** Ce dont il se protège, l'instant du choc s'il est connu (s), et le temps qu'il gardera sa garde. */
  let threat: { at: Point; hitIn: number | null; left: number } | null = null;
  let hasBlocked = false;

  const canGuard = () => isHuman() && !trip.homing && (body.human?.grown() ?? 0) > 0.9;
  const raise = (at: Point, hitIn: number | null, left: number) => (threat = { at, hitIn, left });
  const onBurst = (burst: Burst) => {
    explode(burst);
    if (burst.near) raise(burst, 0, HOLD_S);
  };
  const fly = (engines: Jettison, dt: number) => {
    engines.step(dt, canGuard() ? body.at() : null).forEach(onBurst);
    const back = canGuard() ? engines.incoming() : null;
    if (back) raise(back, null, 0.3);
    if (engines.isOver()) body.jettison = null;
  };
  const strike = () => {
    guard.strike();
    hasBlocked = true;
  };
  const countDown = (dt: number) => {
    if (!threat) return;
    const { hitIn } = threat;
    if (hitIn !== null && hitIn <= dt) strike();
    threat.hitIn = hitIn !== null && hitIn > dt ? hitIn - dt : null;
    threat.left -= dt;
    if (threat.left <= 0) threat = null;
  };
  /** Le bouclier est rangé après un choc : ce qu'il en dit, s'il a la tête à parler. */
  const comment = (): Stage | null => {
    if (!hasBlocked || body.shield) return null;
    hasBlocked = false;
    return canGuard() && !trip.falling && body.human?.isCalm() ? humanSays(trip, trip.talk(SHIELDED)) : null;
  };
  const stop = onApex('apex-blast', ({ x, y, reach, seconds }) => {
    const me = body.at();
    if (canGuard() && Math.hypot(x - me.x, y - me.y) < reach + WARY_PX) raise({ x, y }, seconds, seconds + HOLD_S);
  });
  return {
    stop,
    /** Une bobine lancée sur lui : elle éclate contre le bouclier, au ralenti le temps qu'il l'ouvre. */
    parry: (toss: Toss, shoot: (at: number) => void) => {
      if (!canGuard()) return;
      const hit = interceptTime(toss, body.at(), leaveTime(toss, viewSize()), { danger: BODY_PX, safe: IMPACT_PX });
      if (hit === null) return;
      raise(tossAt(toss, hit), null, realTime(hit) + OPEN_S);
      shoot(hit);
    },
    /** Avant qu'il bouge ; rend ce qu'il dit une fois le bouclier rangé. */
    step: (dt: number): Stage | null => {
      if (body.jettison) fly(body.jettison, dt);
      countDown(dt);
      guard.step(dt, threat && canGuard() ? threat.at : null);
      return comment();
    },
    /** Dit aux explosions où il est, et ce que son bouclier arrête. */
    tell: () => {
      const { x, y, vx, vy } = body.at();
      emitApex('apex-explorer-move', { x, y, vx, vy, radius: isHuman() ? WAKE_PX : ORB_RADIUS, wall: guard.wall() });
    },
  };
}
