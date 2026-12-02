import { describe, expect, it } from 'vitest';
import {
  BAND_COUNT,
  LEVELS_STALE_MS,
  SPECTRUM_SIZE,
  buildLevels,
  createLevels,
  createSpeechLevels,
  freshBands,
  smoothToward,
} from './assistantLevels';

const flat = (value: number) => new Array<number>(SPECTRUM_SIZE).fill(value);

describe('freshBands', () => {
  it('garde les niveaux récents et remet des zéros passé le délai', () => {
    const bands = flat(0.5);
    expect(freshBands(bands, 1000, 1000 + LEVELS_STALE_MS)).toBe(bands);
    expect(freshBands(bands, 1000, 1000 + LEVELS_STALE_MS + 1)).toEqual(flat(0));
  });
});

describe('smoothToward', () => {
  it('monte plus vite qu’il ne retombe', () => {
    const up = new Float32Array(SPECTRUM_SIZE);
    smoothToward(up, flat(1), 16.7);
    const down = new Float32Array(SPECTRUM_SIZE).fill(1);
    smoothToward(down, flat(0), 16.7);
    expect(up[0] ?? 0).toBeGreaterThan(1 - (down[0] ?? 0));
  });
  it('donne le même résultat à 30 et à 60 images par seconde', () => {
    const fast = new Float32Array(SPECTRUM_SIZE);
    for (let i = 0; i < 12; i++) smoothToward(fast, flat(1), 1000 / 60);
    const slow = new Float32Array(SPECTRUM_SIZE);
    for (let i = 0; i < 6; i++) smoothToward(slow, flat(1), 1000 / 30);
    expect(slow[0] ?? 0).toBeCloseTo(fast[0] ?? 0, 5);
  });
  it('revient exactement à zéro', () => {
    const smooth = new Float32Array(SPECTRUM_SIZE).fill(0.8);
    for (let i = 0; i < 400; i++) smoothToward(smooth, flat(0), 16.7);
    expect(Array.from(smooth).every((v) => v === 0)).toBe(true);
  });
  it('borne les valeurs reçues', () => {
    const smooth = new Float32Array(SPECTRUM_SIZE);
    for (let i = 0; i < 200; i++) smoothToward(smooth, flat(5), 16.7);
    expect(Math.max(...smooth)).toBeLessThanOrEqual(1);
  });
});

describe('buildLevels', () => {
  it('prend le pic de chaque groupe de 4 bandes', () => {
    const smooth = new Float32Array(SPECTRUM_SIZE);
    smooth[1] = 0.9;
    smooth[30] = 0.4;
    const levels = buildLevels(smooth, 0.3, createLevels());
    expect(levels.bands).toHaveLength(BAND_COUNT);
    expect(levels.bands[0]).toBeCloseTo(0.9, 5);
    expect(levels.bands[7]).toBeCloseTo(0.4, 5);
    expect(levels.bands[3]).toBe(0);
    expect(levels.energy).toBe(0.3);
  });
  it('estompe le spectre entre voisines', () => {
    const smooth = new Float32Array(SPECTRUM_SIZE);
    smooth[10] = 1;
    const { spectrum } = buildLevels(smooth, 0, createLevels());
    expect(spectrum[10] ?? 0).toBeGreaterThan(spectrum[12] ?? 0);
    expect(spectrum[12] ?? 0).toBeGreaterThan(0);
    expect(spectrum[14]).toBe(0);
  });
});

describe('createSpeechLevels', () => {
  it('suit les niveaux reçus puis retombe au repos quand ils cessent', () => {
    let target: readonly number[] = flat(0.8);
    let now = 1000;
    const read = createSpeechLevels(
      () => target,
      () => now,
    );
    let levels = read();
    for (let i = 0; i < 30; i++) {
      now += 16.7;
      levels = read();
    }
    expect(levels.energy).toBeGreaterThan(0.5);
    expect(levels.bands[0] ?? 0).toBeGreaterThan(0.5);
    target = flat(0);
    for (let i = 0; i < 400; i++) {
      now += 16.7;
      levels = read();
    }
    expect(levels.energy).toBe(0);
    expect(levels.bands[0]).toBe(0);
  });
});
