/** Le corps humain de l'Assistant en mouvement (ADR 0022) : il marche, court, saute, s'accroche, tombe, se reçoit, grandit. Ne décide de rien. */
import type { Flight } from '../explorerFlight';
import { bonesOf, CHEST, gripIn, jointIn, lowest, packBones, seatIn, type Bones, type Vec } from './humanBones';
import { armLength, reachTo, type Side } from './humanReach';
import { createPlayer, reachOf, secondsOf, takeoffOf, type MoveName } from './humanMoves';

/** Sa taille à l'écran (px). */
export const HUMAN_PX = 340;
/** Marge sous ses semelles (px). */
const SOLE_PX = 5;
/** Encore en boule, il garde la place de la sphère (px). */
const BALL_PX = 48;
/** Pesanteur à son échelle : il mesure 1,75 m (px/s²). */
const GRAVITY = (9.81 * HUMAN_PX) / 1.75;
/** De trois quarts quand il se déplace : on voit encore son visage (rad). */
const ASIDE = 1.12;
/** Le sol qui se dérobe de plus que cela d'une image à l'autre n'est plus sous lui (px). */
const LOST_PX = 40;
/** Assez près de là où il va (px). */
const THERE_PX = 14;
/** Vitesse de chute au-delà de laquelle il amortit (px/s). */
const HARD_LANDING = 420;
/** Il prend son élan ce temps avant de décoller (s). */
const WINDUP_S = 0.62;
/** Plongeon : corps presque à l'horizontale (rad), et temps qu'il lui faut pour se redresser avant le sol (s). */
const FLAT = 1.52;
const UPRIGHT_S = 0.42;
/** Le poing vient à peu près à cette distance devant lui (part de sa taille) ; le peintre le grossit d'autant (px). */
const FIST_DEPTH = 0.3;
const DEPTH_PX = 44 * 35;
/** Le haut du buste ; ce qu'il porte est devant, un peu plus bas (part de sa taille). */
const TORSO = 2;
const HOLD = [-0.09, 0.19] as const;
/** Ce vers quoi il tend les mains est un peu devant lui (part de sa taille). */
const AHEAD = 0.2;
/** Part du chemin que ses mains font à chaque image vers un nouveau but, et le poignet sous le milieu de l'objet. */
const CLASP_SHARE = 0.3;
const PALM = 0.02;
/** L'os de la tête. */
const HEAD = 4;
/** La bouche, vue de l'articulation de la tête (part de sa taille), et son écart pour qu'on voie la main. */
const MOUTH = [0, 0.035, 0.1] as const;
/** La quinte de toux, plié en deux, dans la capture du rire (s). */
const COUGH_AT_S = 4.9;
const CALM: readonly MoveName[] = ['idle', 'talk', 'laugh', 'walk'];
/** Un bond monte un peu plus haut que là où il se pose (px). */
const HOP_PX = 28;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const toward = (from: number, to: number, seconds: number, dt: number) => from + (to - from) * (1 - Math.exp(-dt / seconds));

/** Part de la sphère qui a fondu dans son corps, pour `k` de 0 (la sphère) à 1 (humain). */
export const fleshAt = (k: number): number => smooth((k - 0.35) / 0.5);

/** Ce dont un mouvement le déplace à l'écran, de trois quarts (px). */
export const travelOf = (name: MoveName): number => Math.abs(reachOf(name)) * Math.sin(ASIDE) * HUMAN_PX;

/** Ce qu'il montre à cet instant. */
export interface HumanFrame {
  bones: Float32Array;
  /** Tourné vers sa gauche à l'écran (rad), et incliné par le geste qui le tient. */
  yaw: number;
  roll: number;
  /** 0 : encore une sphère, 1 : tout à fait humain. */
  grown: number;
}
/** Là où il est : jusqu'où aller à gauche et à droite, et la hauteur du sol, à l'écran (px). */
export interface View {
  left: number;
  right: number;
  floor: number;
}
interface Point {
  x: number;
  y: number;
}
/** Ce qu'il fait au sol : aller à `goal`, en courant ou non, ou rester là, dans cette humeur. */
export interface Want {
  goal?: number;
  run?: boolean;
  /** Vers où il se tourne sur place : -1 la gauche de l'écran, 1 la droite. */
  look?: number;
  mood?: 'idle' | 'talk' | 'laugh' | 'cough';
}
type Hold = 'hang' | 'sit';

/** Son corps : où il est, ce qu'il joue, et comment il se tient. */
export class Human {
  private x: number;
  private y: number;
  private vx = 0;
  private vy = 0;
  private yaw = 0;
  private roll = 0;
  private facing = 0;
  private where: 'ground' | 'air' | 'held' = 'air';
  /** Bond vers une prise : d'où il part, et la part du trajet faite. */
  /** Le poing tendu vers la souris : de quel côté, vers où (dans le repère du corps), et à quel point. */
  private fist: { side: Side; to: Vec; k: number; isFresh: boolean } | null = null;
  /** Ses deux mains autour d'un objet : son centre (repère du corps), sa demi-largeur (part de sa taille), et à quel point elles y sont. */
  private clasped: { to: Vec; half: number; k: number; isFresh: boolean } | null = null;
  /** Il plonge à plat, de ce côté. */
  private dive = 0;
  /** Le sol à l'image d'avant. */
  private floor = 0;
  private bound: (Point & { s: number }) | null = null;
  private readonly player;
  private bones: Bones;
  /** Les mêmes, sans le bras qu'il tend : c'est par eux qu'il tient une prise. */
  private still: Bones;
  /** Il se protège de ce côté. */
  private wary = 0;
  private size: number;

  constructor(from: Point, grown = 0) {
    [this.x, this.y, this.size] = [from.x, from.y, grown];
    this.player = createPlayer(grown < 1 ? 'rise' : 'fall');
    this.bones = this.still = bonesOf(this.player.now().pose);
  }

  at(): Flight {
    const { x, y, vx, vy } = this;
    return { x, y, vx, vy, ax: 0, ay: 0 };
  }

  grown(): number {
    return this.size;
  }

  grow(by: number) {
    this.size = clamp(this.size + by);
  }

  isDown(): boolean {
    return this.where === 'ground' && !this.isBusy();
  }

  /** Au bas de la fenêtre ; en l'air, il tombe d'abord. Rend vrai une fois arrivé. */
  live(dt: number, view: View, { goal, run = false, look = 0, mood = 'idle' }: Want): boolean {
    this.bound = null;
    this.checkFloor(view);
    if (this.where !== 'ground' && !this.fall(dt, view)) return false;
    const arrived = !this.isBusy() && this.size >= 1 && (goal === undefined || this.go(this.within(goal, view), run));
    if (arrived) this.stay(look, mood);
    this.onFoot(dt, view);
    return arrived;
  }

  /** Sur place, dans cette humeur, un peu tourné vers ce qui l'occupe. */
  private stay(look: number, mood: NonNullable<Want['mood']>) {
    this.facing = 0.45 * (this.wary || Math.max(-1, Math.min(1, look)));
    // Chaque prise de parole commence ailleurs dans la conversation captée.
    const at = { idle: 0, laugh: 0, cough: COUGH_AT_S, talk: Math.random() * secondsOf('talk') }[mood];
    this.move(mood === 'cough' ? 'laugh' : mood, 0.45, at);
  }

  /** Commence une figure, tourné vers `side` (-1 : la gauche de l'écran). */
  start(name: MoveName, side: number, at = 0) {
    this.facing = side;
    this.player.play(name, { fade: 0.28, at });
  }

  /** Au sol et tranquille : de quoi l'interrompre sans casser une figure. */
  isCalm(): boolean {
    return this.isDown() && this.size >= 1 && CALM.includes(this.player.name());
  }

  /** Tend le poing vers ce point de l'écran ; `k` de 0 (bras au repos) à 1 (contact), négatif pour l'élan. */
  punch({ x, y }: Point, k: number) {
    const near = 1 - (FIST_DEPTH * HUMAN_PX) / DEPTH_PX;
    const [dx, dy] = [((x - this.x) * near) / HUMAN_PX, CHEST - ((y - this.y) * near) / HUMAN_PX];
    const side = this.fist?.side ?? (dx > 0 ? 'left' : 'right');
    const [sx, sy] = jointIn(this.bones, side === 'left' ? 5 : 12);
    // Le bras se tend vers la vitre autant que sa longueur le permet.
    const deep = Math.sqrt(Math.max(0.006, (0.97 * armLength(this.bones, side)) ** 2 - (dx - sx) ** 2 - (dy - sy) ** 2));
    this.fist = { side, to: [dx, dy, deep], k, isFresh: true };
  }

  /** Tend le bras vers ce côté de l'écran (unitaire), un peu vers nous, pour porter le bouclier ; `k` : à quel point. */
  guard({ x, y }: Point, k: number) {
    const side: Side = this.fist?.side ?? (x > 0 ? 'left' : 'right');
    const [cos, sin] = [Math.cos(this.yaw), Math.sin(this.yaw)];
    const reach = 0.9 * armLength(this.still, side);
    const [sx, sy, sz] = jointIn(this.still, side === 'left' ? 5 : 12);
    const deep = 0.35;
    const long = Math.hypot(1, deep);
    const out = [(x * cos - deep * sin) / long, -y / long, (x * sin + deep * cos) / long] as const;
    this.fist = { side, to: [sx + reach * out[0], sy + reach * out[1], sz + reach * out[2]], k, isFresh: true };
    this.wary = k > 0.3 ? Math.sign(x) : 0;
  }

  /** Tend les deux mains vers un objet large de `2 half` px dont le centre est là dans la fenêtre, ou le tient contre lui (`null`). */
  clasp(at: Point | null, half: number, k: number) {
    const [cos, sin] = [Math.cos(this.yaw), Math.sin(this.yaw)];
    const [x, y, z] = jointIn(this.still, TORSO);
    const [dx, dy] = at ? [(at.x - this.x) / HUMAN_PX, (at.y - this.y) / HUMAN_PX] : [0, 0];
    const goal: Vec = at ? [dx * cos - AHEAD * sin, CHEST - dy, dx * sin + AHEAD * cos] : [x, y + HOLD[0], z + HOLD[1]];
    // Ses mains glissent d'un but à l'autre au lieu d'y sauter.
    const from = this.clasped?.to ?? goal;
    const s = this.clasped ? CLASP_SHARE : 1;
    const to: Vec = [from[0] + (goal[0] - from[0]) * s, from[1] + (goal[1] - from[1]) * s, from[2] + (goal[2] - from[2]) * s];
    this.clasped = { to, half: half / HUMAN_PX, k, isFresh: true };
  }

  /** Le centre de ce qu'il tient, vu de sa poitrine à l'écran (px). */
  claspAt(): Point | null {
    return this.clasped && this.onScreen(this.clasped.to);
  }

  /** La main devant la bouche ; `k` : à quel point. */
  cover(k: number) {
    const [x, y, z] = jointIn(this.still, HEAD);
    this.fist = { side: 'right', to: [x + MOUTH[0], y + MOUTH[1], z + MOUTH[2]], k, isFresh: true };
  }

  /** Le poignet du bras tendu, vu de sa poitrine à l'écran (px). */
  wrist(): Point {
    return this.onScreen(jointIn(this.bones, this.fist?.side === 'right' ? 14 : 7));
  }

  /** Un point de son corps, vu de sa poitrine à l'écran (px). */
  private onScreen([x, y, z]: Vec): Point {
    const [across, up] = [(x * Math.cos(this.yaw) + z * Math.sin(this.yaw)) * HUMAN_PX, (y - CHEST) * HUMAN_PX];
    const [cos, sin] = [Math.cos(this.roll), Math.sin(this.roll)];
    return { x: across * cos - up * sin, y: -(across * sin + up * cos) };
  }

  /** En pleine course, il s'élance haut et à plat, comme d'une falaise, pour retomber `far` plus loin (px). */
  plunge(side: number, far: number, up: number) {
    [this.where, this.facing, this.dive] = ['air', side, side];
    this.vy = -Math.sqrt(2 * GRAVITY * up);
    this.vx = (side * far * GRAVITY) / (2 * Math.abs(this.vy));
  }

  /** Il tient une prise, ou on le tient. */
  isHeld(): boolean {
    return this.where === 'held';
  }

  /** Il court, à pleine vitesse. */
  isRunning(): boolean {
    return this.player.name() === 'run';
  }

  /** La poursuit ; vrai à la fin. */
  perform(dt: number, view: View): boolean {
    this.checkFloor(view);
    if (this.where !== 'ground') return true;
    this.onFoot(dt, view);
    return this.player.left() < 0.3;
  }

  /** Ses pieds viennent de quitter le sol. */
  hasLeapt(): boolean {
    return this.player.hasLeapt();
  }

  /** Prend son élan, puis bondit jusqu'à la prise `to`, y reste, et le dit. */
  cling(dt: number, view: View, to: Point, by: Hold): boolean {
    if (!this.bound && this.where === 'ground') {
      this.facing = 0;
      this.move('jump', 0.25, Math.max(0, takeoffOf('jump') - WINDUP_S));
      this.onFoot(dt, view);
      if (!this.hasLeapt()) return false;
    }
    this.bound ??= { x: this.x, y: this.y, s: 0 };
    this.where = 'held';
    this.move(by, 0.38);
    this.pose(dt);
    const off = this.holdOffset(by);
    const [goalX, goalY] = [to.x - off.x, to.y - off.y];
    // Tir balistique dont le sommet est la prise.
    const { bound } = this;
    bound.s = Math.min(1, bound.s + dt / Math.sqrt((2 * Math.max(40, bound.y - goalY)) / GRAVITY));
    const { s } = bound;
    [this.vx, this.vy] = [0, 0];
    this.x = bound.x + (goalX - bound.x) * s;
    this.y = bound.y + (goalY - bound.y) * (2 * s - s * s);
    return s >= 1;
  }

  /** Il lâche prise ; `up` : d'un bond qui l'élève de cette hauteur (px). */
  release(up = 0) {
    [this.where, this.bound] = ['air', null];
    if (up > 0) this.vy = -Math.sqrt(2 * GRAVITY * (up + HOP_PX));
  }

  /** Entre ses pieds, à l'écran. */
  feet(): Point {
    return { x: this.x, y: this.y + (CHEST - lowest(this.bones)) * HUMAN_PX };
  }

  /** Le sol l'emporte avec lui. */
  shift(dx: number) {
    this.x += dx;
  }

  /** Où mettre sa poitrine pour que ses mains tiennent ce point ; jamais sous la fenêtre. */
  hungFrom(hand: Point, floor: number): Point {
    const off = this.holdOffset('hang');
    return { x: hand.x - off.x, y: Math.min(hand.y - off.y, this.standing(floor)) };
  }

  /** Porté : sa poitrine est en `at` ; pendu à la souris, ou en vol vers sa bulle, à plat s'il plonge (`plunge` : de quel côté). */
  carry(at: Flight, dt: number, how: 'hang' | 'fall', plunge = 0) {
    [this.where, this.bound, this.facing] = ['held', null, plunge];
    [this.x, this.y, this.vx, this.vy] = [at.x, at.y, at.vx, at.vy];
    this.move(how, 0.35);
    this.pose(dt, plunge ? -FLAT * plunge : how === 'hang' ? 0.42 * Math.tanh(at.vx / 700) : 0);
  }

  frame(): HumanFrame {
    return { bones: packBones(this.bones), yaw: this.yaw, roll: this.roll, grown: this.size };
  }

  /** Le plateau a disparu sous lui, ou il l'a quitté : il tombe. */
  private checkFloor({ floor }: View) {
    if (this.where === 'ground' && floor - this.floor > LOST_PX) [this.where, this.vy] = ['air', 0];
    this.floor = floor;
  }

  /** Passe à ce mouvement, s'il ne le fait pas déjà. */
  private move(name: MoveName, fade: number, at = 0) {
    if (this.player.name() !== name) this.player.play(name, { fade, at });
  }

  /** Un mouvement qui doit aller à son terme : il se relève, ou il amortit sa chute. */
  private isBusy(): boolean {
    const name = this.player.name();
    return (name === 'land' || name === 'rise') && this.player.left() > 0.4;
  }

  private pose(dt: number, lean = 0) {
    // Il ne se redresse qu'une fois ses jambes sorties.
    this.player.step(dt, this.player.name() === 'rise' ? smooth((this.size - 0.22) / 0.3) : 1);
    this.still = bonesOf(this.player.now().pose);
    this.bones = this.withFist(this.withClasp(this.still, dt), dt);
    this.yaw = toward(this.yaw, this.facing * ASIDE, 0.15, dt);
    this.roll = toward(this.roll, lean, 0.12, dt);
  }

  /** Les deux mains de part et d'autre de l'objet, comme on le voit à l'écran ; elles reviennent d'elles-mêmes. */
  private withClasp(bones: Bones, dt: number): Bones {
    const { clasped } = this;
    if (!clasped) return bones;
    if (!clasped.isFresh) clasped.k = toward(clasped.k, 0, 0.12, dt);
    clasped.isFresh = false;
    if (clasped.k < 0.01) this.clasped = null;
    const { to, half, k } = clasped;
    const [cos, sin] = [Math.cos(this.yaw), Math.sin(this.yaw)];
    const hand = (by: number): Vec => [to[0] + by * cos, to[1] - PALM, to[2] + by * sin];
    return reachTo(reachTo(bones, 'left', hand(half), k), 'right', hand(-half), k);
  }

  /** Le bras tendu, qui revient de lui-même si on ne le tend plus. */
  private withFist(bones: Bones, dt: number): Bones {
    const { fist } = this;
    if (!fist) return bones;
    if (!fist.isFresh) [fist.k, this.wary] = [toward(fist.k, 0, 0.12, dt), 0];
    fist.isFresh = false;
    if (Math.abs(fist.k) < 0.01) this.fist = null;
    return reachTo(bones, fist.side, fist.to, fist.k);
  }

  /** Hauteur de sa poitrine, semelles au bas de la fenêtre. */
  private standing(floor: number): number {
    const ball = floor - BALL_PX;
    return ball + (floor - SOLE_PX - (CHEST - lowest(this.bones)) * HUMAN_PX - ball) * smooth(this.size / 0.4);
  }

  /** Où est le point par lequel il tient, vu de sa poitrine (px à l'écran). */
  private holdOffset(by: Hold): Point {
    const [x, y, z] = by === 'hang' ? gripIn(this.still) : seatIn(this.still);
    return { x: (x * Math.cos(this.yaw) + z * Math.sin(this.yaw)) * HUMAN_PX, y: (CHEST - y) * HUMAN_PX };
  }

  /** `x`, retenu là où il peut aller sans le ramener d'un coup s'il en est déjà sorti. */
  private within(x: number, { left, right }: View): number {
    return Math.min(Math.max(x, Math.min(this.x, left)), Math.max(this.x, right));
  }

  /** Ses pas le portent : la capture dit de combien, donc ses pieds ne glissent pas. */
  private onFoot(dt: number, view: View) {
    this.pose(dt);
    const { side, forward, lift } = this.player.now();
    const scale = HUMAN_PX * smooth(this.size);
    const next = this.within(this.x + (side * Math.cos(this.yaw) + forward * Math.sin(this.yaw)) * scale, view);
    [this.vx, this.vy] = [dt > 0 ? (next - this.x) / dt : 0, 0];
    this.x = next;
    this.y = this.standing(view.floor) - lift * scale;
  }

  /** À plat, bras devant, tant que le sol est loin ; il ramène ses jambes dessous pour s'y recevoir. */
  private pullUp({ floor }: View) {
    const soon = this.y + this.vy * UPRIGHT_S + (GRAVITY * UPRIGHT_S ** 2) / 2;
    if (this.vy > 0 && soon > floor - (1 - CHEST) * HUMAN_PX) this.dive = 0;
  }

  /** Tombe ; vrai quand il touche le sol. */
  private fall(dt: number, view: View): boolean {
    const isWhole = this.size >= 1;
    this.where = 'air';
    this.vy += GRAVITY * dt;
    this.vx *= Math.exp(-0.6 * dt);
    this.x = this.within(this.x + this.vx * dt, view);
    this.y += this.vy * dt;
    this.pullUp(view);
    if (isWhole) this.move(this.dive ? 'hang' : 'fall', this.dive ? 0.22 : 0.3);
    this.pose(dt, -FLAT * this.dive);
    if (this.vy < 0 || this.y < this.standing(view.floor)) return false;
    this.where = 'ground';
    if (isWhole) this.move(this.vy > HARD_LANDING ? 'land' : 'idle', 0.14);
    return true;
  }

  /** Va vers `goal` ; vrai une fois arrivé. */
  private go(goal: number, run: boolean): boolean {
    const gap = goal - this.x;
    const far = Math.abs(gap);
    const name = this.player.name();
    if (name === 'stop') return this.player.left() < 0.35;
    if (name === 'run') {
      if (far < travelOf('stop')) this.move('stop', 0.2);
      return false;
    }
    if (far < THERE_PX) return true;
    this.facing = Math.sign(gap);
    this.move(run && far > 1.4 * travelOf('stop') ? 'run' : 'walk', 0.32);
    return false;
  }
}

/** Le saut passe au moins à cette hauteur au-dessus de la bulle (px), un peu au ralenti pour qu'on voie la métamorphose. */
const ARC_PX = 330;
const SLOW = 0.7;

/** Trajet d'un corps lancé de `from`, qui retombe dans la bulle. */
export function tossInto(from: Point, home: Point) {
  const [g, top] = [GRAVITY * SLOW, Math.min(from.y, Math.max(HUMAN_PX / 3, Math.min(from.y, home.y) - ARC_PX))];
  const up = Math.sqrt((2 * Math.max(0, from.y - top)) / g);
  const seconds = up + Math.sqrt((2 * Math.max(1, home.y - top)) / g);
  return {
    seconds,
    /** Où il est à l'instant `t` ; la bulle peut bouger. */
    at: (goal: Point, t: number): Flight => {
      const s = Math.min(1, t / seconds);
      const y = top + (g * (t - up) ** 2) / 2;
      return {
        x: from.x + (goal.x - from.x) * s,
        y: y + (goal.y - home.y) * s,
        vx: (goal.x - from.x) / seconds,
        vy: g * (t - up),
        ax: 0,
        ay: 0,
      };
    },
  };
}

let changed = false;
/** Devenu humain, il le reste jusqu'à la fermeture de l'application, même après être rentré dans sa bulle. */
export const isHuman = (): boolean => changed;
export const becomeHuman = () => (changed = true);
