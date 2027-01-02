import { describe, expect, it } from 'vitest';
import { wheelTarget } from './tabScroll';

describe('molette sur la rangée des catégories', () => {
  it('part de la position courante, puis ajoute les crans à l’élan', () => {
    expect(wheelTarget({ left: 10, target: null, max: 300 }, 100)).toBe(110);
    expect(wheelTarget({ left: 30, target: 110, max: 300 }, 100)).toBe(210);
  });

  it('s’arrête aux deux bouts', () => {
    expect(wheelTarget({ left: 250, target: null, max: 300 }, 100)).toBe(300);
    expect(wheelTarget({ left: 50, target: null, max: 300 }, -100)).toBe(0);
  });
});
