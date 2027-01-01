/**
 * Pannes de propulseur de l'Assistant (ADR 0020) : quand elles arrivent, et le scénario de chacune. La fumée encrasse les
 * propulseurs, et un propulseur encrassé lâche bien plus souvent. Une solution est toujours trouvée avant le bas de la fenêtre : la
 * descente est une part de la hauteur qui reste, donc il ne peut pas la dépasser. Logique pure.
 */
type Pair = readonly [number, number];

/** Ce qui arrive : un raté sans suite, ou une panne ; `dead` : propulseur de gauche, de droite. */
export interface Fault {
  kind: 'cough' | 'failure';
  dead: readonly [boolean, boolean];
  soot: Pair;
  /** L'autre propulseur ne lâchera pas à son tour (panne demandée par le panneau de développeur). */
  alone?: boolean;
  /** Aucun réacteur ne repartira : il devient humain (demandé par le panneau de développeur). */
  human?: boolean;
  /** Part de démontages avec un seul propulseur éteint (curseur du panneau de développeur) ; sinon `REBUILD_RISK.one`. */
  rebuild?: number | undefined;
}

/** Risque de panne à chaque passage dans la fumée (choix de l'utilisateur) ; sinon le propulseur tousse, sans suite. */
export const SMOKE_RISK = 0.7;
/** Entièrement recouvert de fumée (choix de l'utilisateur) : risque d'une panne, et part de tous les cas où les deux lâchent ensemble. */
export const COVERED_RISK = { any: 0.9, both: 0.25 };
/** Il est dans la fumée au-dessus de la première épaisseur, il en est sorti sous la seconde. */
export const IN_SMOKE = [0.3, 0.1] as const;
/** La panne se déclare juste après la sortie, où elle se voit ; s'il n'arrive pas à sortir, au bout de `STUCK_S` (s). */
const CHOKE_S = [0.1, 0.5] as const;
const STUCK_S = 5;
/** Risque par seconde à l'air libre, pour l'ensemble. */
const CLEAN_RISK = 0.0024;
/** Temps pour s'encrasser en pleine fumée, puis pour se nettoyer à l'air libre ; bien plus vite si la souris l'évente (s). */
const CLOG_S = 1.5;
const CLEAR_S = 12;
const FAN_S = 0.8;
/** Répit à l'air libre : au départ, et après une panne ou un raté (s). */
const GRACE_S = 5;
const REST_S = 15;

export function stepSoot(soot: number, smoke: number, fanned: boolean, dt: number): number {
  const clean = soot * Math.exp(-dt / (fanned ? FAN_S : CLEAR_S));
  return clean + (1 - clean) * (1 - Math.exp((-smoke * dt) / CLOG_S));
}

interface Air {
  fanned: boolean;
  ready: boolean;
  covered?: boolean;
}

/** Le tirage d'un passage dans la fumée, s'il en a été entièrement recouvert, et quand il se déclare : une fois sorti, ou au plus tard. */
interface Due {
  draw: number;
  covered: boolean;
  wait: number;
  latest: number;
}

const agedBy = (dt: number, due: Due, now: { ready: boolean; covered: boolean; inside: boolean }): Due => ({
  draw: due.draw,
  covered: due.covered || now.covered,
  wait: now.inside ? due.wait : due.wait - dt,
  // Tenu dans la fumée à la souris, il n'essaie pas encore d'en sortir : ce temps-là ne compte pas.
  latest: now.ready ? due.latest - dt : due.latest,
});

/** Usure des deux propulseurs pendant une promenade. */
export function createWear(random: () => number = Math.random) {
  let soot: Pair = [0, 0];
  let rest = GRACE_S;
  let inside = false;
  let due: Due | null = null;
  const enterOrLeave = (smoke: number) => {
    if (!inside && smoke > IN_SMOKE[0]) {
      inside = true;
      const wait = CHOKE_S[0] + random() * (CHOKE_S[1] - CHOKE_S[0]);
      due ??= { draw: random(), covered: false, wait, latest: STUCK_S };
    } else if (smoke < IN_SMOKE[1]) inside = false;
  };
  const strike = (kind: Fault['kind'], both: boolean): Fault => {
    const left = random() * (soot[0] + soot[1] + 0.02) < soot[0] + 0.01; // le plus encrassé lâche plus souvent
    const fault: Fault = { kind, dead: [both || left, both || !left], soot };
    if (kind === 'failure') soot = [0.15, 0.15];
    rest = REST_S;
    due = null;
    return fault;
  };
  const bothToo = () => random() < 0.05 + 0.12 * Math.min(...soot);
  const strikeSmoked = ({ draw, covered }: { draw: number; covered: boolean }): Fault => {
    if (draw >= (covered ? COVERED_RISK.any : SMOKE_RISK)) return strike('cough', false);
    return strike('failure', covered ? draw < COVERED_RISK.both : bothToo());
  };
  const strikeClean = () => (random() < 0.4 ? strike('cough', false) : strike('failure', bothToo()));
  return {
    /** `smoke` : fumée autour de chaque propulseur (0 à 1) ; `covered` : on ne voit plus rien de lui ; `ready` : il est en état d'avoir une panne, sinon elle attend. */
    step: (dt: number, smoke: Pair, { fanned, ready, covered = false }: Air): Fault | null => {
      soot = [stepSoot(soot[0], smoke[0], fanned, dt), stepSoot(soot[1], smoke[1], fanned, dt)];
      enterOrLeave(Math.max(...smoke));
      rest -= dt;
      if (due) due = agedBy(dt, due, { ready, covered, inside });
      if (!ready) return null;
      if (due) return Math.min(due.wait, due.latest) <= 0 ? strikeSmoked(due) : null;
      if (rest > 0 || random() >= CLEAN_RISK * dt) return null;
      return strikeClean();
    },
  };
}

/** Ce qui le sauve : relance, secousse, feuille morte, recul du canon, rebond sur le bord, retour sur un seul propulseur, ou le
 * réacteur qui se démonte et se remonte tout seul. */
export type Remedy = 'restart' | 'shake' | 'leaf' | 'cannon' | 'bounce' | 'limp' | 'rebuild';
type Rescue = Remedy | 'fanned';

/** Ce qu'il dit à chaque temps du scénario (`troublePhrases.ts`). */
export type Topic =
  | 'cough'
  | 'coughSmoke'
  | 'oneOut'
  | 'oneOutSmoke'
  | 'bothOut'
  | 'domino'
  | 'failedTry'
  | 'secondTry'
  | 'rise'
  | 'relief'
  | 'rainbow'
  | 'rainbowBoth'
  | 'revision'
  | `try-${Rescue}`;

export type Act =
  | 'sputter'
  | 'hang'
  | 'sink'
  | 'ignite'
  | 'shake'
  | 'leaf'
  | 'cannon'
  | 'bounce'
  | 'rebuild'
  | 'crank'
  | 'rise'
  | 'climb'
  | 'rainbow';

/** Un temps du scénario. */
export interface Beat {
  act: Act;
  say: Topic;
  /** Force des propulseurs, 0 éteint. */
  power: Pair;
  /** Hauteur perdue à la fin, en part de celle qui le séparait du bas quand tout a commencé (1 : le bas). */
  depth: number;
}

export interface Plot {
  beats: Beat[];
  /** Ensuite : la promenade reprend, il rentre se faire réviser, il rentre tant bien que mal sur un propulseur, ou il devient humain (ADR 0022). */
  after: 'resume' | 'revision' | 'limp' | 'human';
}

const FULL: Pair = [1, 1];
const OUT: Pair = [0, 0];
/** Part des pannes qui finissent en démontage, avec un seul propulseur éteint, puis avec les deux (choix de l'utilisateur). */
export const REBUILD_RISK = { one: 0.75, both: 0.1 };
/** Les deux éteints : part des chutes où rien ne repart, et où il devient humain (choix de l'utilisateur). */
export const HUMAN_RISK = 0.1;
/** Les autres fins, à parts égales. */
const ALONE: readonly Remedy[] = ['restart', 'shake', 'limp', 'restart', 'shake'];
const FALLING: readonly Remedy[] = ['restart', 'leaf', 'cannon', 'bounce', 'cannon', 'leaf'];
const ACT_OF: Record<Rescue, Act> = {
  restart: 'ignite',
  shake: 'shake',
  leaf: 'leaf',
  cannon: 'cannon',
  bounce: 'bounce',
  limp: 'sink',
  rebuild: 'rebuild',
  fanned: 'ignite',
};

export const smoky = ({ soot }: Fault) => Math.max(...soot) > 0.3;
const pick = <T>(list: readonly T[], random: () => number): T | undefined =>
  list[Math.min(list.length - 1, Math.floor(random() * list.length))];

/** Le propulseur d'à côté lâche à son tour, plus souvent s'il est encrassé lui aussi. */
const dominoRisk = ({ soot, dead, alone }: Fault) => (alone ? 0 : 0.08 + 0.14 * (dead[0] ? soot[1] : soot[0]));

/** Remonté, le réacteur repart en crachant un arc-en-ciel. */
const rainbowBeat = (say: 'rainbow' | 'rainbowBoth'): Beat => ({ act: 'rainbow', say, power: FULL, depth: 0.15 });

/** Profondeur convenue pour le haut de la fenêtre. */
const TOP = -1;
/** Un réacteur ouvert, l'autre baisse sa poussée pour ne pas le faire tournoyer : il tombe. */
const EASED = 0.35;
/** Sur le propulseur qui reste, il monte en haut de la fenêtre, puis démonte et remonte l'autre en tombant. */
const rebuildAloft = (power: Pair): Beat[] => [
  { act: 'rise', say: 'rise', power, depth: TOP },
  { act: 'rebuild', say: 'try-rebuild', power: [power[0] * EASED, power[1] * EASED], depth: 0.92 },
  rainbowBeat('rainbow'),
];

/** Le dénouement : ce qui le sauve, puis le soulagement, plus haut. */
export function rescueBeats(remedy: Rescue, power: Pair, depth: number): Beat[] {
  if (remedy === 'rebuild' && power !== OUT) return rebuildAloft(power);
  // Démonté, le réacteur ne pousse plus : il perd de la hauteur jusqu'au remontage.
  const grounded = remedy === 'bounce' || depth >= 1;
  const low = grounded ? 1 : remedy === 'rebuild' ? Math.max(depth, Math.min(0.82, depth + 0.3)) : Math.min(0.95, depth + 0.1);
  const rescue: Beat = { act: ACT_OF[remedy], say: `try-${remedy}`, power, depth: low };
  if (remedy === 'rebuild') return [rescue, rainbowBeat('rainbowBoth')];
  return remedy === 'limp' ? [rescue] : [rescue, { act: 'climb', say: 'relief', power: FULL, depth: 0.15 }];
}

function remedyFor({ rebuild = REBUILD_RISK.one }: Fault, power: Pair, random: () => number): Remedy {
  const falling = power === OUT;
  if (random() < (falling ? REBUILD_RISK.both : rebuild)) return 'rebuild';
  return pick(falling ? FALLING : ALONE, random) ?? 'restart';
}

function openingOf(fault: Fault, random: () => number): { beats: Beat[]; power: Pair } {
  const [left, right] = fault.dead;
  if (left && right) return { beats: [{ act: 'hang', say: 'bothOut', power: OUT, depth: 0.64 }], power: OUT };
  const power: Pair = [left ? 0 : 1, right ? 0 : 1];
  const first: Beat = { act: 'sink', say: smoky(fault) ? 'oneOutSmoke' : 'oneOut', power, depth: 0.2 };
  if (random() >= dominoRisk(fault)) return { beats: [first], power };
  return { beats: [first, { act: 'hang', say: 'domino', power: OUT, depth: 0.7 }], power: OUT };
}

const coughOf = (fault: Fault): Plot => {
  const [left, right] = fault.dead;
  const say = smoky(fault) ? 'coughSmoke' : 'cough';
  return { beats: [{ act: 'sputter', say, power: [left ? 0.45 : 1, right ? 0.45 : 1], depth: 0.04 }], after: 'resume' };
};

/** Les tentatives ratées : aucune, une, ou deux. */
function triesFrom(depth: number, power: Pair, random: () => number): Beat[] {
  if (random() >= 0.55) return [];
  // Sans aucun propulseur, rien ne le retient : il tombe jusqu'en bas, et y rebondit.
  const down = (more: number) => (power === OUT ? 1 : depth + more);
  const first: Beat = { act: 'crank', say: 'failedTry', power, depth: down(0.1) };
  return random() >= 0.3 ? [first] : [first, { ...first, say: 'secondTry', depth: down(0.2) }];
}

const deepest = (beats: readonly Beat[]) => Math.max(0, ...beats.map(({ depth }) => depth));

/** Il rebondit au bas de la fenêtre, et deux relances de suite échouent : plus de six secondes sans réacteur. */
const strandedBeats: readonly Beat[] = [
  { act: 'crank', say: 'failedTry', power: OUT, depth: 1 },
  { act: 'crank', say: 'secondTry', power: OUT, depth: 1 },
];
const isStranded = ({ human }: Fault, power: Pair, random: () => number) => power === OUT && (human || random() < HUMAN_RISK);

/** Écrit le scénario d'une panne : elle s'annonce, une ou deux tentatives échouent parfois, puis une solution marche. */
export function plotOf(fault: Fault, random: () => number = Math.random): Plot {
  if (fault.kind === 'cough') return coughOf(fault);
  const { beats, power } = openingOf(fault, random);
  if (isStranded(fault, power, random)) return { beats: [...beats, ...strandedBeats], after: 'human' };
  const remedy = remedyFor(fault, power, random);
  // Planer ou ouvrir le réacteur demande de la hauteur : il s'y met avant d'être en bas.
  if (remedy !== 'rebuild' && remedy !== 'leaf') beats.push(...triesFrom(deepest(beats), power, random));
  beats.push(...rescueBeats(remedy, power, deepest(beats)));
  if (remedy === 'limp') return { beats, after: 'limp' };
  return { beats, after: random() < 0.3 + 0.3 * Math.max(...fault.soot) ? 'revision' : 'resume' };
}

/** Marge sous son centre quand il touche le bas : il reste entier à l'écran (px). */
const FLOOR_MARGIN = 48;
/** En haut, avec la place d'ouvrir un réacteur (px). */
const topOf = (height: number): number => Math.min(185, 0.35 * height);
export const floorOf = (height: number): number => height - FLOOR_MARGIN;

const smooth = (k: number) => k * k * (3 - 2 * k);
/** Le propulseur agonise encore pendant cette part du temps où il lâche ; la chute vient après. */
const HANG = 0.62;
/** Avancement de la descente pendant un temps du scénario : suspendu avant de tomber, ou régulier. */
const EASE: Partial<Record<Act, (k: number) => number>> = {
  hang: (k) => (Math.max(0, k - HANG) / (1 - HANG)) ** 1.6,
  ignite: (k) => k,
  rebuild: (k) => k ** 1.35,
  crank: (k) => k,
  climb: (k) => 1 - (1 - k) ** 3,
  rainbow: (k) => 1 - (1 - k) ** 2,
};

/** Un rebond : de `floor` (1 : le bas) à `floor - high` et retour, `u` de 0 à 1. */
const hop = (high: number, u: number) => 1 - high * 4 * u * (1 - u);
/** La chute qui continue jusqu'au bas, sans ralentir. */
const plunge = (from: number, u: number) => from + (1 - from) * (0.7 * u + 0.3 * u * u);

/** Rebonds successifs : fin (part du temps) et hauteur (part de celle qui le séparait du bas au départ). */
type Hops = readonly (readonly [end: number, high: number])[];
const TUMBLE: Hops = [
  [0.52, 0.34],
  [0.74, 0.15],
  [0.89, 0.06],
  [1, 0.02],
];
const TWITCH: Hops = [
  [0.3, 0.09],
  [0.5, 0.03],
  [0.8, 0.08],
  [1, 0.02],
];
function hopping(hops: Hops, start: number, k: number): number {
  const i = hops.findIndex(([end]) => k < end);
  const [end, high] = hops[i] ?? [1, 0];
  const begin = Math.max(start, hops[i - 1]?.[0] ?? 0);
  return high === 0 ? 1 : hop(high, (k - begin) / (end - begin));
}

const HIT = 0.2;
/** Il tombe jusqu'en bas et rebondit, de moins en moins haut ; déjà en bas, il tressaute. */
const tumble = (from: number, k: number) => (from >= 1 ? hopping(TWITCH, 0, k) : k < HIT ? plunge(from, k / HIT) : hopping(TUMBLE, HIT, k));

/** Le trampoline : de plus en plus haut, et il repart du sommet du dernier rebond. */
const SPRUNG = 0.55;
function trampoline(from: number, k: number): number {
  if (k < HIT) return plunge(from, k / HIT);
  if (k < 0.55) return hop(0.24, (k - HIT) / (0.55 - HIT));
  return hop(SPRUNG, (k - 0.55) / 0.9);
}

/** Il touche le bas, rebondit une fois, et redescend doucement jusqu'à `depth` le temps de sa manœuvre. */
const KICKED = 0.62;
function rebound(from: number, depth: number, k: number): number {
  if (k < 0.1) return plunge(from, k / 0.1);
  if (k < 0.3) return 1 - (1 - KICKED) * (1 - (1 - (k - 0.1) / 0.2) ** 2);
  return KICKED + (depth - KICKED) * smooth((k - 0.3) / 0.7);
}

function depthAt(from: number, { act, power, depth }: Beat, k: number): number {
  if (act === 'bounce') return trampoline(from, k);
  const falling = power[0] + power[1] === 0;
  if (falling && depth >= 1) return tumble(from, k);
  if (falling && (act === 'ignite' || act === 'cannon' || act === 'rebuild')) return rebound(from, depth, k);
  return from + (depth - from) * (EASE[act] ?? smooth)(k);
}

/** La profondeur où un temps du scénario le laisse, d'où part le suivant. */
export const restAfter = (beat: Beat): number => depthAt(beat.depth, beat, 1);

/** Hauteur à l'écran, à la part `k` du temps `beat` ; `start` : là où la panne l'a pris, `from` : la profondeur d'avant. */
export function heightAt(start: number, height: number, from: number, beat: Beat, k: number): number {
  const room = Math.max(1, floorOf(height) - start);
  const top = (topOf(height) - start) / room;
  const real = (depth: number) => (depth === TOP ? top : depth);
  const at = depthAt(real(from), { ...beat, depth: real(beat.depth) }, Math.min(1, Math.max(0, k)));
  return Math.min(Math.max(start, floorOf(height)), start + room * at);
}

/** Un propulseur qui lâche : il avale de la fumée, sa flamme bleue clignote, il recrache des flammes, puis plus rien. */
export type Dying = 'gulp' | 'flicker' | 'spit';
/** Ensuite il est mort : il ne crache plus que de la fumée, davantage quand il essaie en vain de repartir. */
export type Stage = Dying | 'dead' | 'crank' | 'rainbow';
/** Remonté, il crache son arc-en-ciel pendant ce temps (s). */
export const RAINBOW_S = 3.4;
export const GULP_S = 1;
const BLINK_S = 0.15;
/** Force de la flamme par `BLINK_S`, d'abord quand elle clignote, puis entre deux jets de feu. */
const FLICKER = [0.05, 1, 0.05, 0.05, 0.9, 0.05, 0.05, 0.8, 0.05];
const SPIT = [0.05, 0.7, 0.05, 0.05, 0.6, 0.05, 0.05, 0.5, 0.05];
const SPIT_AT = GULP_S + FLICKER.length * BLINK_S;
export const DYING_S = SPIT_AT + SPIT.length * BLINK_S;
const BLINKS = [...FLICKER, ...SPIT];
export const dyingAt = (seconds: number): number => (seconds < GULP_S ? 1 : (BLINKS[Math.floor((seconds - GULP_S) / BLINK_S)] ?? 0));
export const stageAt = (seconds: number): Dying | null =>
  seconds < 0 || seconds >= DYING_S ? null : seconds < GULP_S ? 'gulp' : seconds < SPIT_AT ? 'flicker' : 'spit';

const HICCUPS = [0.02, 0.34];
/** Force d'un propulseur touché, une fois passé le clignotement : ratés, essais d'allumage, reprise. */
export function powerAt(act: Act, goal: number, k: number): number {
  if (goal >= 1) return 1;
  // Un raté : deux hoquets, où il s'éteint un instant.
  if (act === 'sputter') return HICCUPS.some((at) => k >= at && k < at + 0.05) ? 0.05 : k > 0.8 ? 1 : goal + 0.35 * Math.sin(k * 9.4) ** 2;
  if (act === 'ignite') return goal + 0.4 * Math.max(0, Math.sin(k * 9.4)) * (1 - k);
  return goal;
}

/** Inclinaison : vers le propulseur éteint, en se secouant, ou en se balançant comme une feuille (rad). */
export function listAt(act: Act, [left, right]: Pair, seconds: number, k: number): number {
  if (act === 'climb') return 0;
  if (act === 'rainbow') return 0.12 * Math.sin(seconds * 2.6);
  if (act === 'shake') return 0.5 * Math.sin(seconds * 15) * Math.sin(Math.PI * k);
  if (act === 'leaf') return 0.45 * Math.sin(seconds * 2.4);
  if (act === 'cannon') return 0;
  // Il penche du côté démonté, tiré par le propulseur qui reste ; moins qu'ailleurs, pour que l'éclaté se lise.
  if (act === 'rebuild') return 0.26 * (left - right) + 0.07 * Math.sin(seconds * 2.1);
  return 0.42 * (left - right) + (left + right === 0 ? 0.22 * Math.sin(seconds * 1.7) : 0);
}

/** Écart sur le côté (px). */
export function swayAside(act: Act, seconds: number): number {
  // L'arc-en-ciel ondule derrière lui.
  if (act === 'rainbow') return 44 * Math.sin(seconds * 2.6);
  return act === 'leaf' ? -62 * Math.sin(seconds * 2.4 - 0.9) : act === 'climb' ? 0 : 14 * Math.sin(seconds * 1.7);
}

/** Un seul propulseur pousse encore : il part dans tous les sens, comme un ballon qui se dégonfle. */
export const isWild = (act: Act, [left, right]: Pair): boolean =>
  (act === 'sink' || act === 'ignite' || act === 'crank' || act === 'shake') && left + right === 1;

/** Son écart (px) et son inclinaison en plus (rad), poussé du côté `side` (-1 ou 1) ; trois rythmes sans rapport : rien ne se répète. */
export function wildAt(seconds: number, side: number): { x: number; y: number; list: number } {
  const wave = (rate: number, shift: number) => Math.sin(rate * seconds + shift);
  return {
    x: side * (105 * wave(2.3, 0) + 60 * wave(4.1, 0.8) - 60 * Math.sin(0.8)),
    y: 62 * wave(3.3, 0.5) + 40 * wave(5.7, 2) - 62 * Math.sin(0.5) - 40 * Math.sin(2),
    list: 0.7 * wave(3.1, 0) + 0.45 * wave(6.7, 1),
  };
}
