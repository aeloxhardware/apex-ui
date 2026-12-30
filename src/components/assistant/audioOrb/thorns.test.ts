import { describe, expect, it } from 'vitest';
import { createLevels } from '@/utils/assistantLevels';
import { OrbModel } from './orbModel';
import { stepThorns, THORN_HZ, thornPath } from './thorns';

const model = new OrbModel({ size: 100, still: true });
model.step(16, createLevels());
const shape = { frame: model.frame, centre: 50, timeS: 0, energy: 1 };
const reaches = (path: string) => [...path.matchAll(/L([\d.]+) ([\d.]+)L/g)].map((m) => Math.hypot(Number(m[1]) - 50, Number(m[2]) - 50));

describe('épines de la sphère', () => {
  it('sortent et rentrent progressivement', () => {
    expect(stepThorns(0, true, 100)).toBeGreaterThan(0);
    expect(stepThorns(0, true, 100)).toBeLessThan(1);
    expect(stepThorns(0, true, 1000)).toBe(1);
    expect(stepThorns(1, false, 1000)).toBe(0);
  });

  it('aucune sans refus ; sinon des pointes qui dépassent de la sphère sans sortir du cadre', () => {
    expect(thornPath({ ...shape, strength: 0 })).toBe('');
    const tips = reaches(thornPath({ ...shape, strength: 1 }));
    expect(tips.length).toBeGreaterThan(20);
    expect(Math.max(...tips)).toBeGreaterThan(44);
    expect(Math.max(...tips)).toBeLessThanOrEqual(50);
  });

  it('tremblent sans dépasser trois battements par seconde (photosensibilité)', () => {
    expect(THORN_HZ).toBeLessThan(3);
  });
});
