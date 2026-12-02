import { describe, expect, it } from 'vitest';
import { getBackground, parseBackground, setBackground } from './backgroundPrefs';

describe('backgroundPrefs', () => {
  it("retombe sur l'orage pour une valeur inconnue ou absente", () => {
    expect(parseBackground(null)).toBe('storm');
    expect(parseBackground('inconnu')).toBe('storm');
    expect(parseBackground('grid')).toBe('grid');
  });

  it('change de fond et le garde', () => {
    setBackground('grid');
    expect(getBackground()).toBe('grid');
    setBackground('storm');
    expect(getBackground()).toBe('storm');
  });
});
