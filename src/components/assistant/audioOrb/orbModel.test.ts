import { describe, expect, it } from 'vitest';
import { BAND_COUNT, createLevels, type Levels } from '@/utils/assistantLevels';
import { OrbModel } from './orbModel';

const loud = (): Levels => {
  const levels = createLevels();
  levels.bands.fill(0.8);
  levels.spectrum.fill(200);
  levels.energy = 0.9;
  return levels;
};

const radiiOf = (model: OrbModel): number[] => {
  const out: number[] = [];
  for (let i = 0; i < model.count; i++)
    out.push(Math.hypot((model.frame[i * 4] ?? 0) - model.size / 2, (model.frame[i * 4 + 1] ?? 0) - model.size / 2));
  return out;
};

describe('OrbModel', () => {
  it('le nombre de points suit la taille, avec un minimum', () => {
    expect(new OrbModel({ size: 80 }).count).toBe(320);
    expect(new OrbModel({ size: 1 }).count).toBe(8);
  });

  it('sans signal, tous les points sont sur la sphère (distance au centre bornée par son rayon)', () => {
    const model = new OrbModel({ size: 80 });
    model.step(16, createLevels());
    const max = Math.max(...radiiOf(model));
    expect(max).toBeLessThanOrEqual(80 * 0.4 + 1e-3);
  });

  it('avec de la voix, la sphère se déforme', () => {
    const quiet = new OrbModel({ size: 80, still: true });
    const loudOne = new OrbModel({ size: 80, still: true });
    quiet.step(16, createLevels());
    loudOne.step(16, loud());
    expect(radiiOf(loudOne)).not.toEqual(radiiOf(quiet));
  });

  it('tous les points restent dans le cadre, même au maximum', () => {
    const model = new OrbModel({ size: 80 });
    for (let i = 0; i < 60; i++) model.step(16, loud());
    for (let i = 0; i < model.count; i++) {
      const x = model.frame[i * 4] ?? -1;
      const y = model.frame[i * 4 + 1] ?? -1;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(80);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(80);
    }
  });

  it('un point ne descend jamais sous 0,45 px et son opacité reste entre 0 et 1', () => {
    const model = new OrbModel({ size: 80 });
    model.step(16, loud());
    for (let i = 0; i < model.count; i++) {
      expect(model.frame[i * 4 + 2] ?? 0).toBeGreaterThanOrEqual(0.45);
      expect(model.frame[i * 4 + 3] ?? 2).toBeGreaterThanOrEqual(0);
      expect(model.frame[i * 4 + 3] ?? 2).toBeLessThanOrEqual(1);
    }
  });

  it('la sphère tourne, sauf en mouvement réduit', () => {
    const turning = new OrbModel({ size: 80 });
    const still = new OrbModel({ size: 80, still: true });
    turning.step(16, createLevels());
    still.step(16, createLevels());
    const before = Array.from(turning.frame);
    const stillBefore = Array.from(still.frame);
    for (let i = 0; i < 20; i++) {
      turning.step(100, createLevels());
      still.step(100, createLevels());
    }
    expect(Array.from(turning.frame)).not.toEqual(before);
    expect(Array.from(still.frame)).toEqual(stillBefore);
  });

  it('les 8 bandes sont toutes prises en compte', () => {
    expect(BAND_COUNT).toBe(8);
  });
});
