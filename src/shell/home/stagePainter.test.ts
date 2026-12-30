import { describe, expect, it, vi } from 'vitest';
import type { ProjectImages } from '@/utils/projectImages';
import type { LoadResult } from '@/utils/projectRenderer';
import { StagePainter, type StageState } from './stagePainter';

const MODEL: LoadResult = { status: 'model', embedded: null };
const BYTES = new Uint8Array([1]);
const A = { key: 'a:1', path: 'a' };
const B = { key: 'b:1', path: 'b' };

/** Un fil d'images qui garde en mémoire ce qu'on lui a donné à lire. */
function fakeImages(result: LoadResult = MODEL) {
  const held = new Set<string>();
  const load = vi.fn(async (key: string) => {
    if (result.status === 'model') held.add(key);
    return result;
  });
  const draw = vi.fn(async ({ key }: Parameters<ProjectImages['draw']>[0]) => (held.has(key) ? new Uint8ClampedArray(4) : null));
  return { load, draw };
}

function setup(images = fakeImages(), read: (path: string) => Promise<Uint8Array | undefined> = async () => BYTES, now = () => 0) {
  const states: StageState[] = [];
  const show = vi.fn();
  const view = { size: () => ({ width: 800, height: 400 }), show, setState: (s: StageState) => states.push(s) };
  return { painter: new StagePainter(images, read, view, now), states, show, images };
}
const last = (states: StageState[]) => states[states.length - 1]?.status;

describe('grande image du projet', () => {
  it('lit le projet une seule fois, puis le dessine à sa taille affichée, bords lissés', async () => {
    const { painter, states, show, images } = setup();
    await painter.choose(A);
    await painter.paint();
    expect(images.load).toHaveBeenCalledTimes(1);
    expect(show).toHaveBeenLastCalledWith(expect.anything(), 800, 400);
    expect(images.draw).toHaveBeenLastCalledWith(expect.objectContaining({ smooth: true }));
    expect(last(states)).toBe('ready');
  });

  it('jette l’image d’un projet quitté pendant sa lecture', async () => {
    let release = () => {};
    const slow = new Promise<void>((resolve) => (release = resolve));
    const { painter, show, images } = setup(undefined, async (path) => {
      if (path === 'a') await slow;
      return BYTES;
    });
    const first = painter.choose(A);
    void painter.choose(B);
    release();
    await first;
    expect(images.load.mock.calls.map(([key]) => key)).toEqual(['b:1']);
    expect(show).toHaveBeenCalledTimes(1);
  });

  it('tourne sans lissage, puis redonne toute la finesse au repos', async () => {
    const { painter, images } = setup();
    await painter.choose(A);
    await painter.turn(20, 0);
    expect(images.draw).toHaveBeenLastCalledWith(expect.objectContaining({ smooth: false, width: 800 }));
    await painter.rest();
    expect(images.draw).toHaveBeenLastCalledWith(expect.objectContaining({ smooth: true, width: 800 }));
  });

  it('dessine moins fin quand le modèle est trop lourd pour tourner en douceur', async () => {
    let time = 0;
    const { painter, images } = setup(undefined, undefined, () => (time += 100));
    await painter.choose(A);
    await painter.turn(20, 0);
    await painter.turn(20, 0);
    expect(images.draw).toHaveBeenLastCalledWith(expect.objectContaining({ width: 400, height: 200 }));
  });

  it('dit si le fichier manque, est illisible ou n’a pas de modèle, sans le relire à chaque changement de taille', async () => {
    const missing = setup(undefined, async () => Promise.reject(new Error('absent')));
    await missing.painter.choose(A);
    expect(last(missing.states)).toBe('missing');

    for (const status of ['empty', 'unreadable'] as const) {
      const other = setup(fakeImages({ status, embedded: null }));
      await other.painter.choose(A);
      await other.painter.paint();
      expect(last(other.states)).toBe(status);
      expect(other.images.load).toHaveBeenCalledTimes(1);
    }
  });

  it('ne montre plus rien quand il n’y a plus de projet', async () => {
    const { painter, show } = setup();
    await painter.choose(null);
    await painter.paint();
    expect(show).not.toHaveBeenCalled();
  });
});
