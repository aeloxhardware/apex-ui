// Moteur WebGL2 de l'explosion : l'interface aspirée, puis le feu, la fumée, l'anneau de vapeur et le halo par-dessus. Reprend le
// rendu de la simulation fournie par l'utilisateur (ADR 0015), dessiné dans un canevas transparent qui couvre la fenêtre.
import FINAL from './blastFinal.glsl?raw';
import SETTLE from './blastSettle.glsl?raw';
import VOLUME from './blastVolume.glsl?raw';
import PULL from './pull.glsl?raw';
import SPARK from './sparkFragment.glsl?raw';
import SPARK_VERTEX from './sparkVertex.glsl?raw';
import { createBlastGrid, GRID, LIGHT, type BlastGrid } from './blastGrid';
import { createNoise, NOISE_SIDE } from './blastNoise';
import type { BlastSimulation, Puff } from './blastSimulation';
import { hideBehind } from './blastShield';
import { SPARK_STRIDE, SPARK_VEIL, sparkMarks } from './blastSparks';
import type { BlastAir } from './blastWake';
import { calmAt, clamp01, gripAt, haloAt, lingerAt, pullAt, vaporAt, type BlastFrame } from './explosionTimeline';
import {
  beginProgram,
  bindImages,
  createTarget,
  createVolume,
  finishProgram,
  isBuilt,
  setSampling,
  type Program,
  type Target,
} from './glTools';
import { createSparkPainter, type SparkPainter } from './sparkGl';

type Gl = WebGL2RenderingContext;

interface SpoolSprite {
  image: WebGLTexture;
  /** Centre dans la fenêtre, et taille (px). */
  box: readonly [number, number, number, number];
  angle: number;
}

/** Matière d'une explosion et sa dernière image. */
interface Blast {
  simulation: BlastSimulation;
  /** Dernier calcul, et images où il se fond ; `null` avant l'allumage. */
  images: { fresh: Target; past: [Target, Target]; free: () => void } | null;
  /** Image à montrer. */
  shown: Target | null;
  drawnAt: number;
}

export interface ExplosionView {
  /** Instant (s) : négatif pendant l'aspiration. */
  t: number;
  /** Point d'impact, et fenêtre entière que couvre le canevas (px). */
  x: number;
  y: number;
  width: number;
  height: number;
  frame: BlastFrame;
  /** Temps écoulé depuis l'arrivée de l'image de la fenêtre (s). */
  held: number;
  /** Image de la fenêtre : photo, ou film en direct. */
  shot: { image: WebGLTexture; filmed: boolean } | null;
  spool: SpoolSprite | null;
  blast: Blast;
  /** Souris et Assistant, qui traversent la fumée. */
  air?: BlastAir;
  /** 1 ; descend à 0 quand l'explosion est abrégée. */
  presence: number;
}

/** Finesse du feu, en part de la densité de l'écran, choisie par l'utilisateur ; elle baisse au-delà de `MAX_POINTS` (grands écrans). */
const FINE = 1;
const MAX_POINTS = 1920 * 1080;
/** Écart entre deux calculs du volume (s) : à chaque image tant que tout va vite, puis une image sur deux. */
const REFRESH_S = 0.015;
const SLOW_FROM_S = 3;
const SLOW_REFRESH_S = 0.032;

const HALO_PUFFS = 24;

interface Engine {
  gl: Gl;
  pull: Program;
  volume: Program;
  settle: Program;
  final: Program;
  paintSparks: SparkPainter;
  grid: BlastGrid;
  matter: WebGLTexture;
  drift: WebGLTexture;
  noise: WebGLTexture;
}

/** Rien à avaler : hors de la fenêtre, et transparent. */
const NO_SPOOL: Omit<SpoolSprite, 'image'> & { image: null } = { image: null, box: [0, 0, 1, 1], angle: 0 };

function drawPull({ gl, pull: program }: Engine, { t, width, height, frame, held, shot, spool }: ExplosionView) {
  const grip = gripAt(held);
  const swallowed = spool ?? NO_SPOOL;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.useProgram(program.handle);
  bindImages(gl, program, [
    ['uShot', gl.TEXTURE_2D, shot?.image ?? null],
    ['uSprite', gl.TEXTURE_2D, swallowed.image],
  ]);
  gl.uniform1i(program.at('uFilmed'), Number(shot?.filmed));
  gl.uniform2f(program.at('uWindow'), width, height);
  gl.uniform2f(program.at('uCenter'), ...frame.center);
  gl.uniform2f(program.at('uReach'), ...frame.reach);
  gl.uniform1f(program.at('uForce'), pullAt(t) * grip.pull);
  gl.uniform1f(program.at('uCalm'), calmAt(t) * grip.calm);
  gl.uniform4f(program.at('uSpoolBox'), ...swallowed.box);
  gl.uniform2f(program.at('uSpoolTurn'), swallowed.angle, spool ? 1 : 0);
  gl.enable(gl.BLEND);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.BLEND);
}

/** Rectangle visible dans le repère de l'explosion : coin bas gauche, largeur, hauteur. */
const sightOf = ({ x, y, width, height, frame: { scale } }: ExplosionView) =>
  [-x / scale, (y - height) / scale, width / scale, height / scale] as const;

function volumeSize({ width, height }: ExplosionView, density: number): [number, number] {
  const points = width * height * density ** 2;
  const fine = density * Math.min(FINE, Math.sqrt(MAX_POINTS / points));
  return [Math.max(1, Math.round(width * fine)), Math.max(1, Math.round(height * fine))];
}

function createImages(gl: Gl, width: number, height: number): NonNullable<Blast['images']> {
  const fresh = createTarget(gl, gl.RGBA8, width, height);
  const past: [Target, Target] = [createTarget(gl, gl.RGBA16F, width, height), createTarget(gl, gl.RGBA16F, width, height)];
  return { fresh, past, free: () => [fresh, ...past].forEach((target) => target.free()) };
}

/** Images du feu, refaites quand leur taille change ; `null` si la dernière est encore assez récente. */
function imagesToDraw({ gl }: Engine, { t, blast }: ExplosionView, [width, height]: [number, number]): Blast['images'] {
  const fits = blast.images?.fresh.width === width && blast.images.fresh.height === height;
  if (fits && t - blast.drawnAt < (t < SLOW_FROM_S ? REFRESH_S : SLOW_REFRESH_S)) return null;
  if (!fits) {
    blast.images?.free();
    blast.images = createImages(gl, width, height);
    blast.shown = null;
  }
  return blast.images;
}

/** Fond le dernier calcul dans les images précédentes. */
function settle({ gl, settle: program }: Engine, { t, blast }: ExplosionView, { fresh, past }: NonNullable<Blast['images']>) {
  const linger = lingerAt(t);
  const share = linger > 0.001 ? clamp01(1 - Math.exp((blast.drawnAt - t) / linger)) : 1;
  const to = blast.shown === past[0] ? past[1] : past[0];
  gl.bindFramebuffer(gl.FRAMEBUFFER, to.frame);
  gl.viewport(0, 0, to.width, to.height);
  gl.useProgram(program.handle);
  bindImages(gl, program, [
    ['uFresh', gl.TEXTURE_2D, fresh.image],
    ['uPast', gl.TEXTURE_2D, blast.shown?.image ?? fresh.image],
  ]);
  gl.uniform1f(program.at('uShare'), share);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  blast.shown = to;
  blast.drawnAt = t;
}

function drawVolume(engine: Engine, view: ExplosionView, target: Target) {
  const { gl, volume: program, grid, matter, drift, noise } = engine;
  const { simulation } = view.blast;
  simulation.advanceTo(view.t, view.air);
  grid.fill([...simulation.puffs, ...simulation.wake.scraps()], simulation.wake.holes());
  gl.useProgram(program.handle);
  bindImages(gl, program, [
    ['uMatiere', gl.TEXTURE_3D, matter],
    ['uDerive', gl.TEXTURE_3D, drift],
    ['uBruit', gl.TEXTURE_3D, noise],
  ]);
  [grid.matter, grid.drift].forEach((cells, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, GRID, GRID, GRID, gl.RGBA, gl.FLOAT, cells);
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.frame);
  gl.viewport(0, 0, target.width, target.height);
  gl.uniform3f(program.at('uMin'), ...grid.min);
  gl.uniform3f(program.at('uMax'), ...grid.max);
  gl.uniform3f(program.at('uLumiere'), ...LIGHT);
  gl.uniform4f(program.at('uVue'), ...sightOf(view));
  gl.uniform1f(program.at('uPas'), Math.max((grid.max[2] - grid.min[2]) / 90, 0.004));
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

/** Bouffées dont le halo suit le contour : centre et rayon. */
const haloPuffs = (puffs: readonly Puff[]) =>
  Array.from({ length: HALO_PUFFS }, (_, i) => puffs[(i * 7) % puffs.length]).flatMap((b) => (b ? [b.x, b.y, b.radius * 1.1] : [0, 0, 0]));

function drawFinal({ gl, final: program, noise }: Engine, view: ExplosionView) {
  const { t, frame, blast, presence } = view;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.useProgram(program.handle);
  bindImages(gl, program, [
    ['uImage', gl.TEXTURE_2D, blast.shown?.image ?? null],
    ['uBruit', gl.TEXTURE_3D, noise],
  ]);
  gl.uniform3f(program.at('uLumiere'), ...LIGHT);
  gl.uniform2f(program.at('uAxe'), ...frame.axis);
  gl.uniform4f(program.at('uAnneau'), ...vaporAt(t, frame.wall));
  gl.uniform1f(program.at('uReflet'), 0.75 * Math.exp(-2.2 * t));
  gl.uniform4f(program.at('uVue'), ...sightOf(view));
  gl.uniform1f(program.at('uHalo'), haloAt(t));
  gl.uniform3fv(program.at('uBouffees'), haloPuffs(blast.simulation.puffs));
  gl.uniform1f(program.at('uPresence'), presence);
  gl.enable(gl.BLEND);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.BLEND);
}

/** Particules parties vers le fond (`front` faux), à dessiner avant l'explosion, ou vers l'écran, à dessiner après. */
function drawSparks({ paintSparks, noise }: Engine, view: ExplosionView, front: boolean) {
  const marks = sparkMarks(view.blast.simulation.sparks, view.t, front);
  if (view.air?.wall) hideBehind(marks, view.air.wall, SPARK_STRIDE, SPARK_VEIL);
  paintSparks(marks, { sight: sightOf(view), presence: view.presence, noise });
}

function drawView(engine: Engine, view: ExplosionView, density: number) {
  if (view.shot && calmAt(view.t) > 0) drawPull(engine, view);
  if (view.t < 0) return;
  const images = imagesToDraw(engine, view, volumeSize(view, density));
  if (images) {
    drawVolume(engine, view, images.fresh);
    settle(engine, view, images);
  }
  drawSparks(engine, view, false);
  drawFinal(engine, view);
  drawSparks(engine, view, true);
}

type Picture = { pixels: Uint8Array; width: number; height: number } | HTMLCanvasElement | HTMLVideoElement;

export interface ExplosionRenderer {
  /** Vrai quand tout est prêt ; à interroger de temps en temps, chaque appel avance un peu le travail sans figer la page. */
  ready: () => boolean;
  /** Dessine ces explosions, de la plus ancienne à la plus récente. `density` : points du canevas par pixel de la fenêtre. */
  draw: (views: readonly ExplosionView[], density: number) => void;
  /** Image de la fenêtre (bleu, vert, rouge, opacité ; première ligne en haut), ou dessin de la bobine. */
  load: (source: Picture) => WebGLTexture;
  /** Remplace une image de la fenêtre par celle que montre le film. */
  refresh: (image: WebGLTexture, film: HTMLVideoElement) => void;
  drop: (image: WebGLTexture) => void;
}

function loadImage(gl: Gl, source: Picture): WebGLTexture {
  const image = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, image);
  if ('pixels' in source) {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, source.width, source.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, source.pixels);
  } else {
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }
  gl.generateMipmap(gl.TEXTURE_2D);
  // Au bord de la fenêtre, l'image se replie : la déformation n'y trouve jamais de vide.
  setSampling(gl, gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.MIRRORED_REPEAT);
  // L'interface est bien plus serrée dans un sens que dans l'autre : sans cela, ses textes fondraient.
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return image;
}

/** Bruit de la fumée, quelques tranches par appel ; rend `null` tant qu'il n'est pas complet. */
function bakeSlowly(gl: Gl): () => WebGLTexture | null {
  const image = createVolume(gl, gl.RGBA8, NOISE_SIDE, gl.REPEAT);
  const slice = createNoise();
  const SLICES_PER_CALL = 2;
  let done = 0;
  return () => {
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_3D, image);
    for (let i = 0; i < SLICES_PER_CALL && done < NOISE_SIDE; i++, done++) {
      gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, done, NOISE_SIDE, NOISE_SIDE, 1, gl.RGBA, gl.UNSIGNED_BYTE, slice(done));
    }
    return done < NOISE_SIDE ? null : image;
  };
}

/** Prépare le moteur sur ce contexte ; `null` s'il ne sait pas dessiner en haute dynamique. */
export function createExplosionRenderer(gl: Gl): ExplosionRenderer | null {
  if (!gl.getExtension('EXT_color_buffer_float')) return null;
  const pending = [...[PULL, VOLUME, SETTLE, FINAL].map((source) => beginProgram(gl, source)), beginProgram(gl, SPARK, SPARK_VERTEX)];
  const bake = bakeSlowly(gl);
  let engine: Engine | null = null;
  const ready = () => {
    if (engine) return true;
    const noise = bake();
    if (!noise || !pending.every((program) => isBuilt(gl, program))) return false;
    const [pull, volume, settle, final, spark] = pending.map((program) => finishProgram(gl, program));
    if (!pull || !volume || !settle || !final || !spark) return false;
    const cells = () => createVolume(gl, gl.RGBA16F, GRID, gl.CLAMP_TO_EDGE);
    const paintSparks = createSparkPainter(gl, spark);
    engine = { gl, pull, volume, settle, final, paintSparks, noise, grid: createBlastGrid(), matter: cells(), drift: cells() };
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  };
  return {
    ready,
    draw: (views, density) => {
      const current = engine;
      if (!current) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      views.forEach((view) => drawView(current, view, density));
    },
    load: (source) => loadImage(gl, source),
    refresh: (image, film) => {
      gl.bindTexture(gl.TEXTURE_2D, image);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, film);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    drop: (image) => gl.deleteTexture(image),
  };
}
