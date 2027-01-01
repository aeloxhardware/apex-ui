// Scène des explosions : un seul canevas et un seul contexte WebGL2 par-dessus l'interface, créés au premier besoin et partagés par
// toutes. Au repos, plus rien ne tourne et le canevas quitte la page.
import { emitApex } from '@/events/apexEvents';
import type { Capture } from './shotPatch';
import { simulateBlast } from './blastSimulation';
import { airFor, watchAir, type Cloud } from './explosionAir';
import { liveFilm } from './interfaceFilm';
import { createExplosionRenderer, type ExplosionRenderer, type ExplosionView } from './explosionRenderer';
import {
  BLAST_S,
  clamp01,
  frameBlast,
  HURRY_S,
  IGNITION_GAP_S,
  outlived,
  PULL_S,
  SETTLED_S,
  swallowedAt,
  type BlastFrame,
  type ImpactPoint,
} from './explosionTimeline';
import { paintSpool, SPRITE_MARGIN, type SpoolLook } from './spoolSprite';

/** Attente maximale de l'image de la fenêtre : l'aspiration, d'abord imperceptible, a déjà commencé (s). */
const PATIENCE_S = 0.15;

/** Portée du feu, en hauteurs de champignon. */
const REACH = 0.35;

interface Stage {
  canvas: HTMLCanvasElement;
  renderer: ExplosionRenderer;
}

interface TurningLook extends SpoolLook {
  /** Inclinaison (rad) et rotation (rad/s) à l'arrivée. */
  angle?: number;
  spin?: number;
}

interface Play {
  at: ImpactPoint;
  frame: BlastFrame;
  blast: ExplosionView['blast'];
  /** Instant de l'allumage (ms, horloge de la page). */
  ignition: number;
  /** Avant cet instant, l'allumage suivrait un autre de trop près (ms). */
  soonest: number;
  /** Bobine avalée, et l'image de son dessin. */
  sprite: { look: TurningLook; image: WebGLTexture } | null;
  shot: { image: WebGLTexture; since: number; filmed: boolean } | null;
  /** Vrai tant que l'interface peut être aspirée. */
  pulls: boolean;
  /** Vrai tant qu'une image de la fenêtre peut encore arriver. */
  expecting: boolean;
  /** Instant où l'explosion a été abrégée (ms), ou `null`. */
  hurried: number | null;
}

let stage: Stage | null = null;
let plays: Play[] = [];
let frame = 0;
/** Souris et Assistant, suivis tant qu'une explosion est à l'écran. */
let around: ReturnType<typeof watchAir> | null = null;

function createStage(): Stage | null {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '100005' });
  canvas.dataset.apexExplosion = '';
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  const renderer = gl && createExplosionRenderer(gl);
  if (!renderer) return null;
  // Contexte perdu : les explosions en cours s'arrêtent là, la prochaine repart d'un contexte neuf.
  canvas.addEventListener('webglcontextlost', () => {
    if (stage?.canvas !== canvas) return;
    cancelAnimationFrame(frame);
    plays = [];
    rest(stage);
    stage = null;
  });
  return { canvas, renderer };
}

/** Un instant d'aspiration et d'explosion, dessiné hors de la page : la carte graphique finit d'y préparer ses programmes. */
function rehearse(current: Stage, t: number) {
  if (plays.length > 0 || stage !== current) return;
  const view = { width: 64, height: 64 };
  const now = performance.now();
  const play = newPlay({ at: { x: 32, y: 64, inX: 0, inY: -1 }, suction: null }, view, now);
  loadSpool(current, play, { color: '#808080', label: 'PLA', width: 52, height: 94 });
  loadShot(current, play, { ...view, left: 0, top: 0, pixels: new Uint8Array(4 * 64 * 64), hidden: [] });
  current.renderer.draw([viewOf(play, now + t * 1000, view)], 1);
  release(current, play);
}

const WARM_UP_MS = 16;

/** Compile et prépare le moteur en arrière-plan, avant qu'on en ait besoin (survol de l'AMS, bobine prise). */
export function warmUpExplosions(): void {
  if (stage) return;
  const fresh = createStage();
  stage = fresh;
  const check = () => {
    if (!fresh || stage !== fresh) return;
    if (!fresh.renderer.ready()) setTimeout(check, WARM_UP_MS);
    else [-0.3, 0.1].forEach((t, i) => setTimeout(() => rehearse(fresh, t), 50 * (i + 1)));
  };
  check();
}

const windowSize = () => ({ width: window.innerWidth, height: window.innerHeight });

function spoolOf({ sprite, at }: Play, t: number): ExplosionView['spool'] {
  const size = swallowedAt(t);
  if (!sprite || t >= 0 || size <= 0) return null;
  const { width, height, angle = 0, spin = 0 } = sprite.look;
  const box = [at.x, at.y, size * (width + 2 * SPRITE_MARGIN), size * (height + 2 * SPRITE_MARGIN)] as const;
  return { image: sprite.image, box, angle: angle + spin * (t + PULL_S) };
}

const presenceOf = ({ hurried }: Play, now: number) => (hurried === null ? 1 : 1 - clamp01((now - hurried) / 1000 / HURRY_S));

function viewOf(play: Play, now: number, view: { width: number; height: number }): ExplosionView {
  const t = (now - play.ignition) / 1000;
  return {
    t,
    ...view,
    x: play.at.x,
    y: play.at.y,
    frame: play.frame,
    held: play.shot ? (now - play.shot.since) / 1000 : 0,
    shot: play.shot,
    spool: spoolOf(play, t),
    blast: play.blast,
    presence: presenceOf(play, now),
  };
}

function releaseShot({ renderer }: Stage, play: Play) {
  if (play.shot) renderer.drop(play.shot.image);
  if (play.sprite) renderer.drop(play.sprite.image);
  play.shot = play.sprite = null;
  play.expecting = play.pulls = false;
}

function release(current: Stage, play: Play) {
  releaseShot(current, play);
  play.blast.images?.free();
  play.blast.images = play.blast.shown = null;
}

/** Sans image de la fenêtre à temps, l'aspiration n'aurait rien à tordre : l'explosion part aussitôt. */
function skipLatePull(play: Play, now: number) {
  if (play.shot || now >= play.ignition) return;
  if (play.expecting && now < play.ignition - (PULL_S - PATIENCE_S) * 1000) return;
  play.expecting = false;
  play.ignition = Math.max(now, play.soonest);
}

function rest({ canvas }: Stage) {
  around?.stop();
  around = null;
  canvas.remove();
  canvas.width = canvas.height = 1;
  window.removeEventListener('resize', onResize);
}

function isOver({ ignition, hurried }: Play, now: number): boolean {
  return now - ignition >= BLAST_S * 1000 || (hurried !== null && now - hurried >= HURRY_S * 1000);
}

function keepOnly(current: Stage, stays: (play: Play) => boolean) {
  plays.filter((play) => !stays(play)).forEach((play) => release(current, play));
  plays = plays.filter(stays);
}

/** Points du canevas par pixel : ceux de l'écran tant que l'interface y est dessinée ; le feu et la fumée n'en demandent pas plus d'un. */
function densityFor(now: number): number {
  const density = window.devicePixelRatio || 1;
  return plays.some((play) => now < play.ignition + SETTLED_S * 1000) ? density : Math.min(density, 1);
}

function step() {
  const current = stage;
  if (!current) return;
  const now = performance.now();
  keepOnly(current, (play) => !isOver(play, now));
  if (plays.length === 0) {
    rest(current);
    return;
  }
  for (const play of plays) {
    showFilm(current, play, now);
    skipLatePull(play, now);
    if (now - play.ignition >= SETTLED_S * 1000) releaseShot(current, play);
  }
  const density = densityFor(now);
  const view = windowSize();
  const [width, height] = [Math.round(view.width * density), Math.round(view.height * density)];
  const { canvas, renderer } = current;
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const air = around?.step(now) ?? { mouse: null, orb: null };
  renderer.draw(
    plays.map((play) => ({ ...viewOf(play, now, view), air: airFor(air, play.at, play.frame.scale) })),
    density,
  );
  frame = requestAnimationFrame(step);
}

/** Les explosions allumées, pour qui demande s'il est dans leur fumée. */
function clouds(): Cloud[] {
  const now = performance.now();
  return plays
    .filter((play) => play.ignition <= now)
    .map((play) => ({ puffs: play.blast.simulation.puffs, at: play.at, scale: play.frame.scale, presence: presenceOf(play, now) }));
}

const hurry = (play: Play, now: number) => (play.hurried ??= now);

function add(play: Play, now: number) {
  const idle = plays.length === 0;
  const lasting = plays.filter((p) => p.hurried === null);
  const ending = outlived(
    lasting.map((p) => p.ignition / 1000),
    play.ignition / 1000,
  );
  lasting.filter((p) => ending.includes(p.ignition / 1000)).forEach((p) => hurry(p, now));
  plays = [...plays, play];
  const { at, frame: place, ignition } = play;
  emitApex('apex-blast', { x: at.x, y: at.y, reach: REACH * place.scale, seconds: Math.max(0, ignition - now) / 1000 });
  if (!idle || !stage) return;
  document.documentElement.append(stage.canvas); // hors de `body`, seul filmé
  window.addEventListener('resize', onResize);
  around ??= watchAir(clouds);
  cancelAnimationFrame(frame);
  step();
}

/** Arrête net les aspirations en cours, et leurs explosions avec elles. */
function cancelPulls() {
  const now = performance.now();
  if (stage) keepOnly(stage, (play) => play.ignition <= now);
}

/** Changement d'espace ou de projet : plus d'aspiration, et la fumée restante s'efface vite. */
export function endExplosions(): void {
  cancelPulls();
  plays.forEach((play) => hurry(play, performance.now()));
}

/** La fenêtre a changé de taille : son image ne lui correspond plus. */
function onResize() {
  cancelPulls();
  const current = stage;
  if (current) plays.forEach((play) => releaseShot(current, play));
}

function loadShot({ renderer }: Stage, play: Play, picture: Capture) {
  play.shot = { image: renderer.load(picture), since: performance.now(), filmed: false };
}

/** Dès que le film tourne, il prend la place de la photo : l'interface reste vivante là où elle se déforme. */
function showFilm({ renderer }: Stage, play: Play, now: number) {
  const film = play.pulls ? liveFilm() : null;
  if (!film) return;
  play.shot ??= { image: renderer.load(film), since: now, filmed: true };
  renderer.refresh(play.shot.image, film);
  play.shot.filmed = true;
}

function loadSpool({ renderer }: Stage, play: Play, look: TurningLook) {
  const drawing = paintSpool(look, window.devicePixelRatio || 1);
  if (drawing) play.sprite = { look, image: renderer.load(drawing) };
}

interface ExplosionRequest {
  at: ImpactPoint;
  /** Bobine à avaler et image de la fenêtre à venir ; `null` : l'explosion seule. */
  suction: { spool: TurningLook; whenShot: (use: (shot: Capture | null) => void) => void } | null;
}

function newPlay({ at, suction }: ExplosionRequest, view: { width: number; height: number }, ignition: number, soonest = 0): Play {
  const place = frameBlast(at, view);
  return {
    at,
    frame: place,
    blast: { simulation: simulateBlast(place, Math.random), images: null, shown: null, drawnAt: 0 },
    ignition,
    soonest,
    sprite: null,
    shot: null,
    expecting: suction !== null,
    pulls: suction !== null,
    hurried: null,
  };
}

/** Lance une explosion ; rend le délai avant son allumage (ms), ou `null` si le moteur n'est pas prêt ou n'existe pas ici. */
export function startExplosion(request: ExplosionRequest): number | null {
  const current = stage;
  const { suction } = request;
  if (!current?.renderer.ready()) return null;
  const now = performance.now();
  const soonest = Math.max(...plays.map((play) => play.ignition + IGNITION_GAP_S * 1000), 0);
  const ignition = Math.max(now + (suction ? PULL_S * 1000 : 0), soonest);
  const play = newPlay(request, windowSize(), ignition, soonest);
  if (suction) loadSpool(current, play, suction.spool);
  add(play, now);
  suction?.whenShot((shot) => {
    if (shot && play.expecting && !play.shot && plays.includes(play)) loadShot(current, play, shot);
    play.expecting = false;
  });
  return ignition - now;
}
