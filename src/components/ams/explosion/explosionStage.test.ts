import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExplosionView } from './explosionRenderer';
import { BLAST_S, HURRY_S, IGNITION_GAP_S, PULL_S } from './explosionTimeline';
import type { Capture } from './shotPatch';

const engine = vi.hoisted(() => ({
  ready: true,
  drawn: [] as ExplosionView[][],
  loaded: 0,
  dropped: 0,
  filmed: 0,
  film: null as object | null,
}));
vi.mock('./explosionRenderer', () => ({
  createExplosionRenderer: () => ({
    ready: () => engine.ready,
    draw: (views: ExplosionView[]) => engine.drawn.push(views),
    load: () => ({ id: ++engine.loaded }),
    refresh: () => engine.filmed++,
    drop: () => engine.dropped++,
  }),
}));
vi.mock('./interfaceFilm', () => ({ liveFilm: () => engine.film }));
vi.mock('./spoolSprite', () => ({ paintSpool: () => ({}), SPRITE_MARGIN: 52 }));

let frames: (() => void)[] = [];
let shown: object[] = [];
let resize: Set<() => void>;
let lose: () => void = () => undefined;
let hasWebgl = true;

function fakeCanvas() {
  const canvas = {
    style: {},
    dataset: {},
    width: 0,
    height: 0,
    getContext: () => (hasWebgl ? {} : null),
    addEventListener: (_: string, listener: () => void) => (lose = listener),
    remove: () => (shown = shown.filter((c) => c !== canvas)),
  };
  return canvas;
}

/** Avance l'horloge et joue les images de la page, à 50 par seconde. */
function play(ms: number) {
  for (let t = 0; t < ms; t += 20) {
    vi.advanceTimersByTime(20);
    const due = frames;
    frames = [];
    due.forEach((frame) => frame());
  }
}

const spot = (x: number, y = 1080) => ({ at: { x, y, inX: 0, inY: y === 1080 ? -1 : 0 } });
const spool = { color: '#3d7be0', width: 52, height: 94 };
const picture: Capture = { left: 0, top: 0, width: 8, height: 8, pixels: new Uint8Array(256), hidden: [] };
const pulled = { spool, whenShot: (give: (shot: Capture | null) => void) => give(picture) };
const lastDrawn = () => engine.drawn[engine.drawn.length - 1] ?? [];

async function loadStage() {
  vi.resetModules();
  const stage = await import('./explosionStage');
  stage.warmUpExplosions();
  play(200);
  Object.assign(engine, { drawn: [], loaded: 0, dropped: 0 });
  return stage;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  Object.assign(engine, { ready: true, film: null, filmed: 0 });
  [frames, shown, resize, hasWebgl] = [[], [], new Set(), true];
  vi.stubGlobal('window', {
    innerWidth: 1920,
    innerHeight: 1080,
    devicePixelRatio: 1,
    dispatchEvent: () => true,
    addEventListener: (type: string, listener: () => void) => type === 'resize' && resize.add(listener),
    removeEventListener: (_: string, listener: () => void) => resize.delete(listener),
  });
  vi.stubGlobal('document', { createElement: fakeCanvas, documentElement: { append: (c: object) => shown.push(c) } });
  vi.stubGlobal('requestAnimationFrame', (frame: () => void) => frames.push(frame));
  vi.stubGlobal('cancelAnimationFrame', () => (frames = []));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('scène des explosions', () => {
  it('aspire l’interface, explose, puis ne laisse rien derrière elle', async () => {
    const stage = await loadStage();
    expect(stage.startExplosion({ ...spot(900), suction: pulled })).toBeCloseTo(PULL_S * 1000);
    play(400);
    expect(lastDrawn()[0]?.t).toBeLessThan(0);
    expect(lastDrawn()[0]?.shot).not.toBeNull();
    expect(lastDrawn()[0]?.spool).not.toBeNull();
    play(600);
    expect(lastDrawn()[0]?.t).toBeGreaterThan(0);
    expect(lastDrawn()[0]?.shot).not.toBeNull(); // les contrastes reviennent en douceur
    play(800);
    expect(lastDrawn()[0]?.shot).toBeNull();
    play(BLAST_S * 1000);
    expect(shown).toHaveLength(0);
    expect(frames).toHaveLength(0);
    expect(resize.size).toBe(0);
    expect(engine.dropped).toBe(engine.loaded);
  });

  it('ne garde la densité de l’écran que le temps de montrer l’interface', async () => {
    const stage = await loadStage();
    Object.assign(window, { devicePixelRatio: 1.5 });
    stage.startExplosion({ ...spot(900), suction: pulled });
    play(500);
    expect(shown[0]).toMatchObject({ width: 2880, height: 1620 });
    play(1500);
    expect(shown[0]).toMatchObject({ width: 1920, height: 1080 });
  });

  it('sans image à temps, explose seule sans attendre davantage', async () => {
    const stage = await loadStage();
    stage.startExplosion({ ...spot(900), suction: { spool, whenShot: () => undefined } });
    play(120);
    expect(lastDrawn()[0]?.t).toBeLessThan(0);
    play(80);
    expect(lastDrawn()[0]?.t).toBeGreaterThanOrEqual(0);
  });

  it('le film prend la place de la photo dès qu’il tourne, et l’interface reste vivante', async () => {
    const stage = await loadStage();
    stage.startExplosion({ ...spot(900), suction: pulled });
    play(200);
    expect(lastDrawn()[0]?.shot?.filmed).toBe(false);
    engine.film = {};
    play(200);
    expect(lastDrawn()[0]?.shot?.filmed).toBe(true);
    expect(engine.filmed).toBe(10); // une image du film par image affichée
    play(1500);
    expect(lastDrawn()[0]?.shot).toBeNull();
    const shown = engine.filmed;
    play(1000);
    expect(engine.filmed).toBe(shown); // l'interface remise en place, on n'en lit plus rien
  });

  it('avec le film seul, aspire sans attendre de photo', async () => {
    const stage = await loadStage();
    engine.film = {};
    stage.startExplosion({ ...spot(900), suction: { spool, whenShot: (give) => give(null) } });
    play(300);
    expect(lastDrawn()[0]?.t).toBeLessThan(0);
    expect(lastDrawn()[0]?.shot?.filmed).toBe(true);
  });

  it('ignore une image arrivée trop tard', async () => {
    const stage = await loadStage();
    let late: (shot: Capture | null) => void = () => undefined;
    stage.startExplosion({ ...spot(900), suction: { spool, whenShot: (give) => (late = give) } });
    play(400);
    late(picture);
    play(20);
    expect(lastDrawn()[0]?.shot).toBeNull();
  });
});

describe('scène des explosions, plusieurs à la fois', () => {
  it('n’allume jamais deux explosions sans l’écart qui évite des éclairs trop rapprochés', async () => {
    const stage = await loadStage();
    const starts = [300, 900, 1500].map((x) => stage.startExplosion({ ...spot(x), suction: null }));
    expect(starts).toEqual([0, IGNITION_GAP_S * 1000, 2 * IGNITION_GAP_S * 1000]);
    play(500);
    expect(lastDrawn().filter((view) => view.t >= 0)).toHaveLength(1);
    expect(shown).toHaveLength(1); // un seul canevas pour toutes
  });

  it('une explosion encore en feu s’efface quand une autre se prépare', async () => {
    const stage = await loadStage();
    stage.startExplosion({ ...spot(300), suction: null });
    play(2000);
    stage.startExplosion({ ...spot(1500), suction: pulled });
    play((HURRY_S * 1000) / 2);
    expect(lastDrawn()[0]?.presence).toBeLessThan(0.7);
    expect(lastDrawn()[1]?.presence).toBe(1);
    play(HURRY_S * 1000);
    expect(lastDrawn()).toHaveLength(1);
  });
});

describe('scène des explosions, dérangée', () => {
  it('un changement d’espace arrête net une aspiration et efface vite une explosion allumée', async () => {
    const stage = await loadStage();
    stage.startExplosion({ ...spot(300), suction: null });
    play(2000);
    stage.startExplosion({ ...spot(1500), suction: pulled });
    play(100);
    stage.endExplosions();
    play(20);
    expect(lastDrawn()).toHaveLength(1);
    expect(engine.dropped).toBe(engine.loaded);
    play(HURRY_S * 1000);
    expect(shown).toHaveLength(0);
  });

  it('une fenêtre redimensionnée pendant l’explosion perd sa déformation, pas son feu', async () => {
    const stage = await loadStage();
    stage.startExplosion({ ...spot(900), suction: pulled });
    play(900);
    resize.forEach((listener) => listener());
    play(20);
    expect(lastDrawn()).toHaveLength(1);
    expect(lastDrawn()[0]?.shot).toBeNull();
  });

  it('sans WebGL2, ou moteur pas encore prêt, il n’y a pas d’explosion', async () => {
    hasWebgl = false;
    const bare = await loadStage();
    expect(bare.startExplosion({ ...spot(900), suction: null })).toBeNull();
    [hasWebgl, engine.ready] = [true, false];
    const slow = await loadStage();
    expect(slow.startExplosion({ ...spot(900), suction: null })).toBeNull();
    expect(shown).toHaveLength(0);
  });

  it('après une perte de contexte, la suivante repart d’un moteur neuf', async () => {
    const stage = await loadStage();
    stage.startExplosion({ ...spot(900), suction: null });
    play(100);
    lose();
    expect(shown).toHaveLength(0);
    expect(stage.startExplosion({ ...spot(900), suction: null })).toBeNull();
    stage.warmUpExplosions();
    play(200);
    expect(stage.startExplosion({ ...spot(900), suction: null })).toBe(0);
  });
});
