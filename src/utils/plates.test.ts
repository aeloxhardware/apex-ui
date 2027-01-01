import { describe, expect, it } from 'vitest';
import { onActivePlate, slotAt, slotCell, slotOrigin, withLockToggled, withNewPlate, withoutPlate, type PlatesState } from './plates';

const PLATE = { width: 200, depth: 200 };
const one: PlatesState = { slots: [0], active: 0 };

describe('plateaux', () => {
  it('range les quatre premiers en carré, numérotés de gauche à droite puis vers l’avant', () => {
    expect([0, 1, 2, 3, 4].map(slotCell)).toEqual([
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 0 },
    ]);
  });

  it('retrouve le plateau sous un point, et rien entre deux plateaux', () => {
    for (let slot = 0; slot < 36; slot++) {
      const { x, z } = slotOrigin(slot, PLATE);
      expect(slotAt(x + 90, z - 90, PLATE)).toBe(slot);
    }
    expect(slotAt(135, 0, PLATE)).toBeNull();
    expect(slotAt(-270, 0, PLATE)).toBeNull();
  });

  it('ajoute au premier emplacement libre, retire sans jamais vider', () => {
    const three = withNewPlate(withNewPlate(one));
    expect(three).toEqual({ slots: [0, 1, 2], active: 2 });
    const holed = withoutPlate(three, 1);
    expect(holed).toEqual({ slots: [0, 2], active: 2 });
    expect(withNewPlate(holed)).toEqual({ slots: [0, 1, 2], active: 1 });
    expect(withoutPlate(holed, 2)).toEqual({ slots: [0], active: 0 });
    expect(withoutPlate(one, 0)).toBe(one);
  });

  it('verrouille et déverrouille ; un plateau retiré perd son verrou', () => {
    const locked = withLockToggled(withNewPlate(one), 1);
    expect(locked.locked).toEqual([1]);
    expect(withLockToggled(locked, 1).locked).toEqual([]);
    expect(withoutPlate(locked, 1).locked).toEqual([]);
  });

  it('avec un seul plateau tout modèle est dessus, sinon seulement ceux de son contour', () => {
    expect(onActivePlate(one, 500, 500, PLATE)).toBe(true);
    const two = withNewPlate(one);
    expect(onActivePlate(two, 270, 0, PLATE)).toBe(true);
    expect(onActivePlate(two, 0, 0, PLATE)).toBe(false);
  });
});
