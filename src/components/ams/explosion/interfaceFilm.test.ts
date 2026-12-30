import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const track = { stop: vi.fn(), restrictTo: vi.fn(async () => undefined) };
const stream = { getTracks: () => [track], getVideoTracks: () => [track] };
let give: () => void = () => undefined;
const ask = vi.fn(() => new Promise((resolve) => (give = () => resolve(stream))));
const body = { style: { isolation: '' } };

/** Laisse aboutir tout ce qui est déjà résolu. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));

async function loadFilm(desktop = true) {
  vi.resetModules();
  vi.stubGlobal('window', {
    apexDesktop: desktop ? { captureUiPixels: () => undefined } : undefined,
    RestrictionTarget: { fromElement: async (element: object) => element },
  });
  return import('./interfaceFilm');
}

beforeEach(() => {
  vi.clearAllMocks();
  body.style.isolation = '';
  vi.stubGlobal('navigator', { mediaDevices: { getDisplayMedia: ask } });
  vi.stubGlobal('document', { body, createElement: () => ({ play: async () => undefined, readyState: 4 }) });
});
afterEach(() => vi.unstubAllGlobals());

describe('interface filmée en direct', () => {
  it('ne filme que le contenu de la page, et arrête tout à la fin', async () => {
    const film = await loadFilm();
    void film.startFilm();
    void film.startFilm();
    expect(ask).toHaveBeenCalledTimes(1);
    expect(film.liveFilm()).toBeNull();
    give();
    await settled();
    expect(track.restrictTo).toHaveBeenCalledWith(body);
    expect(film.liveFilm()).not.toBeNull();
    film.stopFilm();
    expect(film.liveFilm()).toBeNull();
    expect(track.stop).toHaveBeenCalled();
    expect(body.style.isolation).toBe('');
  });

  it('ne garde pas un film qui démarre une fois la bobine rangée', async () => {
    const film = await loadFilm();
    void film.startFilm();
    film.stopFilm();
    give();
    await settled();
    expect(film.liveFilm()).toBeNull();
    expect(track.stop).toHaveBeenCalled();
    expect(body.style.isolation).toBe('');
  });

  it('sans cadrage possible, ne filme pas du tout : la bobine s’y verrait', async () => {
    track.restrictTo.mockRejectedValueOnce(new Error('non'));
    const film = await loadFilm();
    void film.startFilm();
    give();
    await settled();
    expect(film.liveFilm()).toBeNull();
    expect(track.stop).toHaveBeenCalled();
  });

  it('dans un navigateur, ne demande rien', async () => {
    const film = await loadFilm(false);
    await film.startFilm();
    expect(ask).not.toHaveBeenCalled();
  });
});
